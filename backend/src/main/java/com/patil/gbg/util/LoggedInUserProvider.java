package com.patil.gbg.util;

import com.patil.gbg.security.CustomUserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class LoggedInUserProvider {

    public static Long getUserId() {
        CustomUserDetails user = (CustomUserDetails)
                SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        return user.getUserId();
    }
}

