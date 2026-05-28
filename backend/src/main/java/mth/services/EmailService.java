package mth.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

	@Autowired(required = false)
	private JavaMailSender mailSender;

	public void sendEmail(String to, String subject, String body) {
		System.out.println("=================================================");
		System.out.println("SENDING EMAIL TO: " + to);
		System.out.println("SUBJECT: " + subject);
		System.out.println("BODY:\n" + body);
		System.out.println("=================================================");

		if (mailSender != null) {
			try {
				SimpleMailMessage message = new SimpleMailMessage();
				message.setTo(to);
				message.setSubject(subject);
				message.setText(body);
				mailSender.send(message);
				System.out.println("Email sent successfully using JavaMailSender!");
			} catch (Exception e) {
				System.out.println("Failed to send email via SMTP, logged instead. Error: " + e.getMessage());
			}
		} else {
			System.out.println("JavaMailSender not configured, logged email to console only.");
		}
	}
}
