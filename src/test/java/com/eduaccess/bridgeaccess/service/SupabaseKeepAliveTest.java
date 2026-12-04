package com.eduaccess.bridgeaccess.service;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.JdbcTemplate;

class SupabaseKeepAliveTest {

	private final JdbcTemplate jdbc = mock();

	private final SupabaseKeepAlive keepAlive = new SupabaseKeepAlive(this.jdbc, Duration.ofHours(1));

	@Test
	void pingRunsATrivialQuery() {
		given(this.jdbc.queryForObject("SELECT 1", Integer.class)).willReturn(1);

		this.keepAlive.ping();

		verify(this.jdbc).queryForObject("SELECT 1", Integer.class);
	}

	@Test
	void pingSurvivesADatabaseOutage() {
		given(this.jdbc.queryForObject("SELECT 1", Integer.class))
			.willThrow(new DataAccessResourceFailureException("down"));

		assertThatCode(this.keepAlive::ping).doesNotThrowAnyException();
	}

}
