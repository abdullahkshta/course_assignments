import mongoose, { Schema } from "mongoose";
import { genderEnum, provided, userRole } from "../../common/enums/index.js";
const userSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 20,
      lowercase: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 20,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-zA-Z].*@[a-zA-Z]+\.(com|net|org)$/,
    },
    provider: {
      type: Number,
      enum: Object.values(provided),
      default: provided.system,
    },
    password: {
      type: String,
      required: function () {
        return this.provider == provided.system;
      },
      min: 6,
      trim: true,
    },
    picture: {
      type: String,
    },
    phone: {
      type: String,
    },
    age: {
      type: Number,
      min: [18, "the Age Most be Greater Then"],
      max: [60, "the Age Most be littler Then"],
    },
    gender: {
      type: Number,
      enum: Object.values(genderEnum),
      default: genderEnum.male,
    },

    role: {
      type: Number,
      enum: Object.values(userRole),
      default: userRole.user,
    },
    loggedoutAT: { type: Date },
    confirmUser: { type: Date },
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
    autoIndex: true,
  },
);
userSchema
  .virtual("userName")
  .set(function (value) {
    let [firstName, lastName] = value.split(" ");
    this.firstName = firstName;
    this.lastName = lastName;
  })
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  });
export const userModel = mongoose.model("User", userSchema);
