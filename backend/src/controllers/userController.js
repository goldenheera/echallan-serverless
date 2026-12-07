const userService = require('../services/userService');

const getUsers = async (req, res, next) => {
  try {
    const result = await userService.listUsers(req.query);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const createPrivilegedUser = async (req, res, next) => {
  try {
    const user = await userService.createPrivilegedUser(
      req.body,
      req.user,
      req.clientIp
    );
    res.status(201).json({
      success: true,
      message: `${user.role} account created for ${user.name}`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await userService.updateUserStatus(
      req.params.id,
      isActive,
      req.user,
      req.clientIp
    );
    res.status(200).json({
      success: true,
      message: `User account ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const searchCitizens = async (req, res, next) => {
  try {
    const citizens = await userService.searchCitizensAndVehicles(req.query.q || '');
    res.status(200).json({
      success: true,
      data: { citizens },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  createPrivilegedUser,
  updateUserStatus,
  searchCitizens,
};
