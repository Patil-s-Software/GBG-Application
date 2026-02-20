package com.patil.gbg.util;

import org.springframework.stereotype.Component;

@Component
public class EmailTemplateBuilder {

    public String buildOtpEmailTemplate(String userName, String otp) {
        return """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Email Verification</title>
        </head>
        <body style="margin:0;padding:0;background-color:#f2f5f9;
                     font-family:Arial,Helvetica,sans-serif;">

            <table width="100%%" cellpadding="0" cellspacing="0" 
                   style="padding:40px 0;">
                <tr>
                    <td align="center">

                        <!-- Main Card -->
                        <table width="480" cellpadding="0" cellspacing="0"
                               style="background:#ffffff;
                                      border-radius:10px;
                                      padding:40px;
                                      box-shadow:0 8px 20px rgba(0,0,0,0.08);">

                            <!-- Header -->
                            <tr>
                                <td align="center" style="padding-bottom:25px;">
                                    <h2 style="margin:0;
                                               color:#0b3d91;
                                               font-size:22px;">
                                        Verify Your Email
                                    </h2>
                                </td>
                            </tr>

                            <!-- Greeting -->
                            <tr>
                                <td style="font-size:14px;
                                           color:#333333;
                                           line-height:1.6;">
                                    Hi </t> """ + userName + """
                                    <br>
                                     Thank you for signing up. Please use the 
                                    verification code below to complete your registration.
                                </td>
                            </tr>

                            <!-- OTP Box -->
                            <tr>
                                <td align="center" style="padding:30px 0;">
                                    <div style="
                                        font-size:30px;
                                        font-weight:bold;
                                        letter-spacing:8px;
                                        color:#ffffff;
                                        background:#0b3d91;
                                        padding:18px 30px;
                                        border-radius:8px;
                                        display:inline-block;">
                                        """ + otp + """
                                    </div>
                                </td>
                            </tr>

                            <!-- Expiry -->
                            <tr>
                                <td style="font-size:13px;
                                           color:#555555;
                                           text-align:center;
                                           line-height:1.5;">
                                    This code will expire in 
                                    <strong>5 minutes</strong>.
                                    <br><br>
                                    If you did not request this email,
                                    you can safely ignore it.
                                </td>
                            </tr>

                            <!-- Divider -->
                            <tr>
                                <td style="padding:30px 0 15px 0;">
                                    <hr style="border:none;
                                               border-top:1px solid #e0e6ed;">
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="font-size:12px;
                                           color:#8a94a6;
                                           text-align:center;">
                                    © 2026 GBG. All rights reserved.
                                    <br>
                                    This is an automated message, please do not reply.
                                </td>
                            </tr>

                        </table>
                        <!-- End Card -->

                    </td>
                </tr>
            </table>

        </body>
        </html>
        """;
    }
}
