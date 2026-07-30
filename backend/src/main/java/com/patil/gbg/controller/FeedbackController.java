package com.patil.gbg.controller;

import com.patil.gbg.dto.FeedbackRequest;
import com.patil.gbg.entities.Feedback;
import com.patil.gbg.service.FeedbackServiceImpl;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
        return new ResponseEntity<>(savedFeedBack,HttpStatus.CREATED);
    }
}
