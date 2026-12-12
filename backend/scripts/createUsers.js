
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

const createUsers = async () => {
  try {
    const users = [
      {
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
      },
      {
        name: process.env.TEACHER_NAME,
        email: process.env.TEACHER_EMAIL,
        password: process.env.TEACHER_PASSWORD,
        role: "teacher",
      },
    ];

    if (users.some((user) => !user.name || !user.email || !user.password)) {
      throw new Error("Admin and teacher details are missing in backend/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected.");

    for (const userData of users) {
      const email = userData.email.toLowerCase().trim();

      const existingUser = await User.findOne({ email });

      if (existingUser) {
        console.log(`${userData.role} account already exists.`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 12);

      await User.create({
        ...userData,
        email,
        password: hashedPassword,
      });

      console.log(`${userData.role} account created.`);
    }
  } catch (error) {
    console.error("Account creation failed:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createUsers();
