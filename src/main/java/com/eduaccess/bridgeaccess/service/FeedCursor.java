package com.eduaccess.bridgeaccess.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

import tools.jackson.databind.ObjectMapper;

/**
 * Keyset position in the Explore feed. Ordered by {@code (published_at desc, id desc)} or by
 * {@code (lower(title) asc, id asc)}. Encoded as base64url JSON:
 * {@code {"p":"<publishedAt>","i":"<id>","t":"<titleKey>"}}. Clients treat it as opaque.
 * {@link Instant#toString()} keeps full (microsecond) precision, so the position round-trips
 * exactly against Postgres {@code timestamptz}. A title cursor stores no timestamp.
 */
public record FeedCursor(Instant publishedAt, UUID id, String title) {

	/** Latest-published cursor: {@code title} is null. */
	public FeedCursor(Instant publishedAt, UUID id) {
		this(publishedAt, id, null);
	}

	private record Payload(String p, String i, String t) {
	}

	public String encode(ObjectMapper mapper) {
		byte[] json = mapper.writeValueAsBytes(
				new Payload(publishedAt == null ? null : publishedAt.toString(), id.toString(), title));
		return Base64.getUrlEncoder().withoutPadding().encodeToString(json);
	}

	/** Returns {@code null} if the value is not a cursor this server issued. */
	public static FeedCursor decode(String value, ObjectMapper mapper) {
		try {
			byte[] json = Base64.getUrlDecoder().decode(value);
			Payload payload = mapper.readValue(new String(json, StandardCharsets.UTF_8), Payload.class);
			if (payload == null || payload.i() == null) {
				return null;
			}
			UUID id = UUID.fromString(payload.i());
			if (payload.t() != null) {
				return new FeedCursor(null, id, payload.t());
			}
			if (payload.p() == null) {
				return null;
			}
			return new FeedCursor(Instant.parse(payload.p()), id, null);
		}
		catch (RuntimeException ex) {
			return null;
		}
	}

}
