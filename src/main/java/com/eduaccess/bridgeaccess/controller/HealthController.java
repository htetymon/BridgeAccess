package com.eduaccess.bridgeaccess.controller;

import java.time.Instant;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * GET /health (API doc section 4): liveness check and keep-warm ping. No X-Device-Id needed
 * (DeviceIdFilter lets it through). The web app calls it on launch so a sleeping server starts
 * waking while the learner is still on the first screen.
 */
@RestController
public class HealthController {

	@GetMapping("/health")
	public Map<String, Object> health() {
		return Map.of("status", "ok", "time", Instant.now().toString());
	}

}
