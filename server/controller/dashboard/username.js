export const DashboardUsername = async (req, res) => {
  try {
    const token = req.cookies.token;

    return res.status(200).json({
      success: true,
      message: "username fetch",
      data: {
        username: req.user.name,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};
