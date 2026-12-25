import { EventEmitter } from "node:events";
import { emailEvent, sendMail, emailTemplate } from "../index.js";
export const emailEvents = new EventEmitter();

emailEvents.on(emailEvent.SIGNUP, async ({ receivers, otp }) => {
  try {
    await sendMail({
      receivers,
      subject: "Welcome to Saraha",
      html: emailTemplate({
        title: "Confirm Email",
        message:
          "Thank you for signing up to Saraha. We are excited to have you on board!",
        otp,
      }),
    });
  } catch (er) {
    console.error(er);
  }
});
emailEvents.on(emailEvent.FORGOT, async ({ receivers, otp }) => {
  try {
    await sendMail({
      receivers,
      subject: "Reset Password",
      html: emailTemplate({
        title: "OTP For Reset Password",
        message:
          "Thank you for signing up to Saraha. We are excited to have you on board!",
        otp,
      }),
    });
  } catch (er) {
    console.error(er);
  }
});
