package com.patil.gbg.email.util;

import java.util.Random;

public class OtpGenerator {
    public static String generateNumericSixDigitOtp(){
        return String.valueOf(100000 + new Random().nextInt(900000));
    }
}
