import { createTransport } from "nodemailer";
import { configService } from "../../config/comfig.service.js";

export const transporter = createTransport({
  service: "gmail",
  auth: {
    user: configService.EMAIL_USER,
    pass: configService.EMAIL_PASSWORD,
  },
});

try {
  await transporter.verify();
  // console.log("server is ready to take our messages ");
} catch (e) {
  console.error(e);
}

export const sendMail = async ({ receivers, subject, html }) => {
  try {
    const info = transporter.sendMail({
      from: `Saraha<${configService.EMAIL_USER}>`,
      ...receivers,
      subject: subject,
      html: html,
    });
  } catch (e) {
    console.error(e);
  }
};
