import mongoose from 'mongoose';

const ConnectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/jobpilot');
    console.log(`database connected`);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

export default ConnectDB;
