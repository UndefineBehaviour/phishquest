package com.phishquest.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({"/{page:[^.]*}", "/assessment/{phase}"})
    public String index() {
        return "forward:/index.html";
    }
}