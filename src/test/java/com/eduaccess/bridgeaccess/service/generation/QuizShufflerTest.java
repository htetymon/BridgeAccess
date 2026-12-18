package com.eduaccess.bridgeaccess.service.generation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import com.eduaccess.bridgeaccess.service.GeneratedLesson;
import com.eduaccess.bridgeaccess.service.GeneratedLesson.QuizQuestion;

class QuizShufflerTest {

	/** Gemini's habit: the correct answer is always option B. */
	private static GeneratedLesson lessonWithAnswersAtB() {
		List<QuizQuestion> quiz = IntStream.rangeClosed(1, 5)
			.mapToObj(i -> new QuizQuestion("Question " + i + "?",
					List.of("Wrong " + i + "a", "Right " + i, "Wrong " + i + "b", "Wrong " + i + "c"), 1,
					"Because " + i + "."))
			.toList();
		return new GeneratedLesson("Title", "Science", "Overview", List.of("Takeaway"), "Summary",
				List.of(new GeneratedLesson.KeyConcept("Term", "Meaning")), quiz);
	}

	@Test
	void keepsEveryQuestionItsOptionsAndItsCorrectAnswer() {
		GeneratedLesson original = lessonWithAnswersAtB();

		GeneratedLesson shuffled = new QuizShuffler(new Random(7)).shuffle(original);

		assertThat(shuffled.quiz()).hasSize(5);
		for (int i = 0; i < 5; i++) {
			QuizQuestion before = original.quiz().get(i);
			QuizQuestion after = shuffled.quiz().get(i);
			assertThat(after.question()).isEqualTo(before.question());
			assertThat(after.explanation()).isEqualTo(before.explanation());
			assertThat(after.options()).containsExactlyInAnyOrderElementsOf(before.options());
			assertThat(after.options().get(after.correctIndex())).isEqualTo("Right " + (i + 1));
		}
		assertThat(shuffled.title()).isEqualTo(original.title());
		assertThat(shuffled.summary()).isEqualTo(original.summary());
		assertThat(shuffled.keyConcepts()).isEqualTo(original.keyConcepts());
	}

	@Test
	void usesEveryPositionInEachQuiz() {
		QuizShuffler shuffler = new QuizShuffler(new Random(42));
		for (int run = 0; run < 500; run++) {
			List<Integer> positions = shuffler.shuffle(lessonWithAnswersAtB())
				.quiz()
				.stream()
				.map(QuizQuestion::correctIndex)
				.toList();
			assertThat(positions).containsAll(List.of(0, 1, 2, 3));
		}
	}

	@Test
	void spreadsAnswersEvenlyOverManyQuizzes() {
		QuizShuffler shuffler = new QuizShuffler(new Random(1));
		int[] counts = new int[4];
		for (int run = 0; run < 2_000; run++) {
			shuffler.shuffle(lessonWithAnswersAtB()).quiz().forEach(q -> counts[q.correctIndex()]++);
		}
		// 10,000 answers: about 2,500 per position.
		for (int count : counts) {
			assertThat(count).isBetween(2_300, 2_700);
		}
	}

	@Test
	void leavesALessonWithoutAUsableQuizUnchanged() {
		GeneratedLesson noQuiz = new GeneratedLesson("Title", "Science", "Overview", List.of(), "Summary", List.of(),
				List.of());
		GeneratedLesson threeOptions = new GeneratedLesson("Title", "Science", "Overview", List.of(), "Summary",
				List.of(), List.of(new QuizQuestion("Q?", List.of("a", "b", "c"), 0, "Why.")));

		assertThat(new QuizShuffler().shuffle(noQuiz)).isSameAs(noQuiz);
		assertThat(new QuizShuffler().shuffle(threeOptions)).isSameAs(threeOptions);
	}

}
