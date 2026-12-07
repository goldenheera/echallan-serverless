const { AuditLog } = require('../models/AuditLog');

const SENSITIVE_KEY_PATTERN = /password|token|secret|authorization|cookie|jwt|credential/i;

/**
 * Recursively strips sensitive keys before persisting audit details.
 * Designed so AuditLogService can later be extracted into an independent
 * AWS Lambda + EventBridge + DynamoDB microservice without coupling.
 */
const sanitizeDetails = (value, depth = 0) => {
  if (depth > 4) return '[Truncated]';
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeDetails(item, depth + 1));
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = '[REDACTED]';
      } else {
        clean[key] = sanitizeDetails(val, depth + 1);
      }
    }
    return clean;
  }
  return value;
};

const recordAuditEvent = async ({
  userId = null,
  userName = 'Anonymous',
  userRole = 'ANONYMOUS',
  action,
  resource,
  resourceId = '',
  details = {},
  ipAddress = 'unknown',
}) => {
  try {
    const sanitized = sanitizeDetails(details);
    const entry = await AuditLog.create({
      userId: userId || null,
      userName: String(userName || 'Anonymous'),
      userRole: String(userRole || 'ANONYMOUS'),
      action: String(action).toUpperCase(),
      resource: String(resource).toUpperCase(),
      resourceId: String(resourceId || ''),
      details: sanitized,
      ipAddress: String(ipAddress || 'unknown'),
      timestamp: new Date(),
    });
    return entry;
  } catch (err) {
    console.error('[AuditService] Failed to persist audit event:', err.message);
    return null;
  }
};

const queryAuditLogs = async ({
  userId,
  userSearch,
  action,
  resource,
  userRole,
  startDate,
  endDate,
  page = 1,
  limit = 15,
}) => {
  const filter = {};

  if (userId) {
    filter.userId = userId;
  }

  if (userSearch && userSearch.trim()) {
    const regex = new RegExp(userSearch.trim(), 'i');
    filter.$or = [{ userName: regex }, { resourceId: regex }];
  }

  if (action && action !== 'ALL') {
    filter.action = action.toUpperCase();
  }

  if (resource && resource !== 'ALL') {
    filter.resource = resource.toUpperCase();
  }

  if (userRole && userRole !== 'ALL') {
    filter.userRole = userRole.toUpperCase();
  }

  if (startDate || endDate) {
    filter.timestamp = {};
    if (startDate) {
      filter.timestamp.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.timestamp.$lte = end;
    }
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [logs, total, distinctActions] = await Promise.all([
    AuditLog.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limitNum).lean(),
    AuditLog.countDocuments(filter),
    AuditLog.distinct('action'),
  ]);

  return {
    logs,
    distinctActions: distinctActions.sort(),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

module.exports = {
  recordAuditEvent,
  queryAuditLogs,
  sanitizeDetails,
};
