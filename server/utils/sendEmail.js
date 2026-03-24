const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

exports.sendQuizLink = async (to, studentName, quizTitle, quizLink, deadline) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    const formattedDate = new Date(deadline).toLocaleDateString('en-US', options);

    const html = `
    <div style="font-family: inherit; max-width: 600px; margin: 0 auto; background-color: #0a0a0f; color: #fff; padding: 40px; border-radius: 12px; border: 1px solid #333;">
      <h2 style="color: #fff; margin-bottom: 20px;">Hello ${studentName},</h2>
      <p style="color: #aaa; font-size: 16px; line-height: 1.5;">You have been invited to participate in a proctored assessment on Quizora.</p>
      
      <div style="background-color: #13131a; padding: 20px; border-radius: 8px; border: 1px solid #222; margin: 30px 0;">
        <h3 style="color: #7c3aed; margin-top: 0;">${quizTitle}</h3>
        <p style="color: #888; margin: 5px 0 0 0;"><strong>Strict Deadline:</strong> ${formattedDate}</p>
      </div>

      <a href="${quizLink}" style="display: inline-block; background: linear-gradient(to right, #7c3aed, #a855f7); color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: bold; font-size: 16px;">Access Secure Quiz</a>
      
      <p style="color: #666; font-size: 13px; margin-top: 40px; border-top: 1px solid #222; padding-top: 20px;">
        Powered by <strong style="color: #7c3aed;">Quizora</strong> AI Proctoring Engine.
      </p>
    </div>
  `;

    return transporter.sendMail({
        from: `"Quizora System" <${process.env.SMTP_USER}>`,
        to,
        subject: `You have been invited to take: ${quizTitle}`,
        html,
    });
};

exports.sendResultEmail = async (to, studentName, quizTitle, score, totalMarks) => {
    const percent = Math.round((score / totalMarks) * 100);
    let color = '#ef4444'; // red
    let msg = "Keep studying! You'll do better next time.";
    if (percent >= 70) { color = '#22c55e'; msg = "Excellent! Outstanding performance!"; }
    else if (percent >= 40) { color = '#eab308'; msg = "Good job! Keep practicing."; }

    const html = `
    <div style="font-family: inherit; max-width: 600px; margin: 0 auto; background-color: #0a0a0f; color: #fff; padding: 40px; border-radius: 12px; border: 1px solid #333;">
      <h2 style="color: #fff; margin-bottom: 20px;">Hello ${studentName},</h2>
      <p style="color: #aaa; font-size: 16px; line-height: 1.5;">Your results for <strong>${quizTitle}</strong> are ready.</p>
      
      <div style="background-color: #13131a; padding: 30px; border-radius: 12px; border: 1px solid #222; margin: 30px 0; text-align: center;">
        <h1 style="color: ${color}; font-size: 48px; margin: 0;">${percent}%</h1>
        <p style="color: #fff; font-size: 20px; font-weight: bold; margin: 10px 0 0 0;">Score: ${score} / ${totalMarks}</p>
        <p style="color: #888; font-size: 14px; margin-top: 15px;">${msg}</p>
      </div>

      <p style="color: #666; font-size: 13px; margin-top: 40px; border-top: 1px solid #222; padding-top: 20px;">
        Powered by <strong style="color: #7c3aed;">Quizora</strong>
      </p>
    </div>
  `;

    return transporter.sendMail({
        from: `"Quizora System" <${process.env.SMTP_USER}>`,
        to,
        subject: `Your quiz result: ${quizTitle}`,
        html,
    });
};
