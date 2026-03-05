package com.patil.gbg.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import java.util.concurrent.Executor;

@EnableAsync
@Configuration
public class AsyncConfig {
    @Bean(name = "emailTaskExecutor")
    public Executor emailTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();

        // Core threads always alive
        executor.setCorePoolSize(5);

        // Maximum threads allowed
        executor.setMaxPoolSize(10);

        // Queue capacity before creating new threads
        executor.setQueueCapacity(100);

        // Thread name prefix (important for debugging)
        executor.setThreadNamePrefix("Email-Async-");

        executor.initialize();
        return executor;
    }
}
