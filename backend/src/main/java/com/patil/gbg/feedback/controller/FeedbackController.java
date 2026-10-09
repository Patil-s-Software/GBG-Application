package com.patil.gbg.feedback.controller;

import com.patil.gbg.feedback.dto.FeedbackRequest;
import com.patil.gbg.feedback.entities.Feedback;
import com.patil.gbg.feedback.service.FeedbackServiceImpl;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/feedbacks")
public class FeedbackController {


    private final FeedbackServiceImpl feedbackService;

    public FeedbackController(FeedbackServiceImpl feedbackService){
        this.feedbackService = feedbackService;
    }

    @PostMapping
    public ResponseEntity<Feedback> submitFeedback(@Valid @RequestBody FeedbackRequest feedbackRequest){
        Feedback savedFeedBack = feedbackService.createFeedback(feedbackRequest);
        log.info("Feedback Saved Successfully");
        return new ResponseEntity<>(savedFeedBack,HttpStatus.CREATED);
    }
}
