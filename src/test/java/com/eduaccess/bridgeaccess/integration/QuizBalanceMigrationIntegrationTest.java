package com.eduaccess.bridgeaccess.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import com.eduaccess.bridgeaccess.seed.BuiltInPackageSeeder;

/**
 * bridgeaccess_migration_6_balance_quiz_answers.sql against a real database: answers move,
 * nothing else changes, saved answers still point at the chosen option, and a second run is a
 * no-op.
 */
class QuizBalanceMigrationIntegrationTest extends PostgresIntegrationTest {

	private static final Path MIGRATION = Path.of("bridgeaccess_migration_6_balance_quiz_answers.sql");

	/** Per question: options sorted, correct option text, target position. */
	private static final String QUESTIONS = """
			select id::text as id, array_to_string(array(select unnest(options) order by 1), '|') as option_set,
			       options[correct_index + 1] as correct, correct_index,
			       ((hashtext(id::text) % 4) + 4) % 4 as target
			  from app.quiz_questions""";

	/** Per saved answer: the option text the learner chose and whether it was right. */
	private static final String ANSWERS = """
			select a.id::text as id, q.options[a.selected_index + 1] as chosen, a.is_correct
			  from app.quiz_answers a join app.quiz_questions q on q.id = a.question_id""";

	@Autowired
	BuiltInPackageSeeder seeder;

	@Test
	void movesAnswersAndKeepsQuestionsAndSavedAnswersIntact() throws Exception {
		this.seeder.seed();
		List<UUID> packages = this.jdbc.queryForList(
				"select distinct package_id from app.quiz_questions order by package_id", UUID.class);
		assertThat(packages).hasSize(6);
		// For every package, four attempts choosing A, B, C and D for every question, so saved
		// answers exist at every old index.
		for (UUID pkg : packages) {
			List<UUID> questions = this.jdbc.queryForList(
					"select id from app.quiz_questions where package_id = ? order by position", UUID.class, pkg);
			for (int choice = 0; choice < 4; choice++) {
				int selected = choice;
				String answers = questions.stream()
					.map(q -> "{\"questionId\":\"" + q + "\",\"selectedIndex\":" + selected + "}")
					.collect(Collectors.joining(","));
				json(as(DEVICE, post("/api/v1/me/quiz-attempts").contentType(MediaType.APPLICATION_JSON)
					.content("{\"id\":\"" + UUID.randomUUID() + "\",\"packageId\":\"" + pkg + "\",\"answers\":["
							+ answers + "]}")),
						201);
			}
		}
		Map<String, Map<String, Object>> questionsBefore = byId(QUESTIONS);
		Map<String, Map<String, Object>> answersBefore = byId(ANSWERS);
		assertThat(answersBefore).hasSize(6 * 4 * 5);

		String script = Files.readString(MIGRATION);
		this.jdbc.execute(script);

		Map<String, Map<String, Object>> questionsAfter = byId(QUESTIONS);
		assertThat(questionsAfter.keySet()).isEqualTo(questionsBefore.keySet());
		questionsAfter.forEach((id, after) -> {
			Map<String, Object> before = questionsBefore.get(id);
			assertThat(after.get("option_set")).isEqualTo(before.get("option_set"));
			assertThat(after.get("correct")).isEqualTo(before.get("correct"));
			assertThat(((Number) after.get("correct_index")).intValue())
				.isEqualTo(((Number) after.get("target")).intValue());
		});
		assertThat(byId(ANSWERS)).isEqualTo(answersBefore);

		// A second run changes nothing.
		this.jdbc.execute(script);
		assertThat(byId(QUESTIONS)).isEqualTo(questionsAfter);
		assertThat(byId(ANSWERS)).isEqualTo(answersBefore);
	}

	private Map<String, Map<String, Object>> byId(String sql) {
		return this.jdbc.queryForList(sql)
			.stream()
			.collect(Collectors.toMap(row -> (String) row.get("id"), row -> row));
	}

}
