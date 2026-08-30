const nodemailer = require("nodemailer");

/**
 * Create Nodemailer transporter from environment variables.
 * Works with Gmail, SMTP, Mailtrap, etc.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || "587"),
    secure: parseInt(process.env.EMAIL_PORT || "587") === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

/**
 * Send email when Admin assigns a new task to an employee.
 * Failure is caught and logged — does NOT throw to caller.
 *
 * @param {Object} options
 * @param {string} options.employeeName
 * @param {string} options.employeeEmail
 * @param {string} options.taskTitle
 * @param {string} options.taskDescription
 * @param {string} options.priority
 * @param {string} options.status
 */
const sendTaskAssignedEmail = async ({ employeeName, employeeEmail, taskTitle, taskDescription, priority, status }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log("📧 Email not configured — skipping task assignment email");
      return;
    }

    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
      to: employeeEmail,
      subject: "New Task Assigned — TaskFlow",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #f9fafb; border-radius: 8px;">
          <h1 style="color: #1e293b; font-size: 24px; margin-bottom: 8px;">📋 New Task Assigned</h1>
          <p style="color: #64748b; margin-bottom: 24px;">Hi <strong>${employeeName}</strong>, you have been assigned a new task.</p>

          <div style="background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px; width: 140px;">Task Title</td>
                <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${taskTitle}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Description</td>
                <td style="padding: 8px 0; color: #1e293b;">${taskDescription}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Priority</td>
                <td style="padding: 8px 0;">
                  <span style="display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600;
                    background: ${priority === "High" ? "#fee2e2" : priority === "Medium" ? "#fef9c3" : "#dcfce7"};
                    color: ${priority === "High" ? "#dc2626" : priority === "Medium" ? "#854d0e" : "#16a34a"};">
                    ${priority}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Status</td>
                <td style="padding: 8px 0; color: #1e293b;">${status}</td>
              </tr>
            </table>
          </div>

          <p style="color: #64748b; font-size: 13px;">Please log in to <strong>TaskFlow</strong> to view and manage your task.</p>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">© 2026 TaskFlow · Built for focused teams</p>
        </div>
      `,
    });

    console.log(`📧 Task assignment email sent to ${employeeEmail}`);
  } catch (error) {
    console.error(`📧 Failed to send task assignment email: ${error.message}`);
    // Intentionally not re-throwing — email failure should not break the API
  }
};

/**
 * Send email to Admin when an employee updates a task status.
 * Failure is caught and logged — does NOT throw to caller.
 *
 * @param {Object} options
 * @param {string} options.employeeName
 * @param {string} options.employeeEmail
 * @param {string} options.taskTitle
 * @param {string} options.previousStatus
 * @param {string} options.newStatus
 */
const sendTaskStatusUpdatedEmail = async ({ employeeName, employeeEmail, taskTitle, previousStatus, newStatus }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD || !process.env.ADMIN_EMAIL) {
      console.log("📧 Email not configured — skipping status update email");
      return;
    }

    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: "Task Status Updated — TaskFlow",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #f9fafb; border-radius: 8px;">
          <h1 style="color: #1e293b; font-size: 24px; margin-bottom: 8px;">🔄 Task Status Updated</h1>
          <p style="color: #64748b; margin-bottom: 24px;">An employee has updated the status of a task.</p>

          <div style="background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px; width: 140px;">Employee</td>
                <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${employeeName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Email</td>
                <td style="padding: 8px 0; color: #1e293b;">${employeeEmail}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Task</td>
                <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${taskTitle}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Previous Status</td>
                <td style="padding: 8px 0; color: #dc2626;">${previousStatus}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-size: 14px;">New Status</td>
                <td style="padding: 8px 0; color: #16a34a; font-weight: 600;">${newStatus}</td>
              </tr>
            </table>
          </div>

          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">© 2026 TaskFlow · Built for focused teams</p>
        </div>
      `,
    });

    console.log(`📧 Status update email sent to admin (${process.env.ADMIN_EMAIL})`);
  } catch (error) {
    console.error(`📧 Failed to send status update email: ${error.message}`);
    // Intentionally not re-throwing — email failure should not break the API
  }
};

module.exports = { sendTaskAssignedEmail, sendTaskStatusUpdatedEmail };
