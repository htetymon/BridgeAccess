package com.eduaccess.bridgeaccess.service;

import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Keeps the Supabase project awake so a free-tier project is not paused after a week without
 * traffic. Each run sends one trivial query, which Supabase counts as database activity, and
 * keeps a pooled connection warm.
 *
 * <p>
 * This only helps while the service itself runs. If the host sleeps when idle, also schedule an
 * external ping (for example a daily request to {@code /actuator/health}).
 */
@Component
@ConditionalOnProperty(name = "bridgeaccess.keep-alive.enabled", havingValue = "true", matchIfMissing = true)
public class SupabaseKeepAlive {

	private static final Logger log = LoggerFactory.getLogger(SupabaseKeepAlive.class);

	private final JdbcTemplate jdbc;

	private final Duration interval;

	public SupabaseKeepAlive(JdbcTemplate jdbc, @Value("${bridgeaccess.keep-alive.interval:1h}") Duration interval) {
		this.jdbc = jdbc;
		this.interval = interval;
		log.info("Supabase keep-alive is on; pinging every {}", interval);
	}

	@Scheduled(initialDelayString = "${bridgeaccess.keep-alive.initial-delay:1m}",
			fixedDelayString = "${bridgeaccess.keep-alive.interval:1h}")
	public void ping() {
		try {
			this.jdbc.queryForObject("SELECT 1", Integer.class);
			log.debug("Supabase keep-alive ping succeeded");
		}
		catch (RuntimeException ex) {
			// A sleeping or restarting database must not stop the schedule; retry next interval.
			log.warn("Supabase keep-alive ping failed; will retry in {}", this.interval, ex);
		}
	}

}
