import nodemailer from "nodemailer";

interface SendEmailProps {
  email: string;
  role: string;
  scheduledTime: string;
  link: string;
}

export const sendEmail = async ({
  email,
  role,
  scheduledTime,
  link,
}: SendEmailProps) => {
  try {
    // Configure transporter
    const transporter = nodemailer.createTransport({
      host: process.env.NEXT_SMTP_HOST!,
      port: Number(process.env.NEXT_SMTP_PORT_MAIL),
      secure: Number(process.env.NEXT_SMTP_PORT_MAIL) === 465, // true for 465, false for other ports
      auth: {
        user: process.env.NEXT_SMTP_USER!,
        pass: process.env.NEXT_SMTP_PASS!,
      },
    });

    // Email content
    const mailOptions = {
      from: `"MockMate" <${process.env.NEXT_SMTP_FROM_EMAIL}>`,
      to: email, // ✅ should be "to", not "email"
      subject: "MockMate Interview Reminder",
      text: `Hello,

This is a reminder that your ${role} interview is scheduled at ${scheduledTime}.
Please join using this link: ${link}

Good luck!
– MockMate Team`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2 style="color: #333;">Hello,</h2>
          <p>This is a reminder that your <strong>${role}</strong> interview is scheduled at <strong>${scheduledTime}</strong>.</p>
          <p>Please join using this link: 
            <a href="${link}" target="_blank" style="color: #007bff;">Join Interview</a>
          </p>
          <p>Good luck!<br/>– MockMate Team</p>
        </div>
      `,
    };

    // Send email
    const response = await transporter.sendMail(mailOptions);
    console.log(`📧 Reminder email successfully sent to ${email}`);

    return {
      success: true,
      messageId: response.messageId,
    };
  } catch (error: any) {
    console.error("❌ Error sending email:", error.message || error);
    throw new Error("Failed to send reminder email");
  }
};
