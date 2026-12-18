package com.eduaccess.bridgeaccess.service.generation;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.random.RandomGenerator;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.eduaccess.bridgeaccess.service.GeneratedLesson;
import com.eduaccess.bridgeaccess.service.GeneratedLesson.QuizQuestion;

/**
 * Places each quiz answer at a random, balanced position before a lesson is saved.
 *
 * <p>
 * Gemini is asked to vary the position of the correct option, but it does not do so reliably:
 * on the live catalogue in December 2026 the correct answer was A 17 times, B 39 times, C 24
 * times and D never, out of 80 questions. A learner could pass by always choosing B. So the
 * server decides the positions itself: across a quiz, every position A to D is used before any
 * is used again, the order of those positions is random, and the wrong options are shuffled
 * into the remaining places. Question text, options and explanations are not changed.
 */
@Component
public class QuizShuffler {

	private static final int OPTIONS = 4;

	private final RandomGenerator random;

	@Autowired
	public QuizShuffler() {
		this(new SecureRandom());
	}

	/** For tests: a seeded generator gives repeatable positions. */
	QuizShuffler(RandomGenerator random) {
		this.random = random;
	}

	/** The same lesson with its quiz options reordered; a lesson without a valid quiz is returned as is. */
	public GeneratedLesson shuffle(GeneratedLesson lesson) {
		List<QuizQuestion> quiz = lesson.quiz();
		if (quiz == null || quiz.isEmpty() || !quiz.stream().allMatch(QuizShuffler::canMove)) {
			return lesson;
		}
		List<Integer> targets = targets(quiz.size());
		List<QuizQuestion> shuffled = new ArrayList<>(quiz.size());
		for (int i = 0; i < quiz.size(); i++) {
			shuffled.add(move(quiz.get(i), targets.get(i)));
		}
		return new GeneratedLesson(lesson.title(), lesson.subject(), lesson.overview(), lesson.keyTakeaways(),
				lesson.summary(), lesson.keyConcepts(), List.copyOf(shuffled));
	}

	/** Every position once per round of four, in random order. */
	private List<Integer> targets(int count) {
		List<Integer> targets = new ArrayList<>(count);
		while (targets.size() < count) {
			List<Integer> round = new ArrayList<>(List.of(0, 1, 2, 3));
			Collections.shuffle(round, this.random);
			targets.addAll(round.subList(0, Math.min(OPTIONS, count - targets.size())));
		}
		Collections.shuffle(targets, this.random);
		return targets;
	}

	private QuizQuestion move(QuizQuestion question, int target) {
		int correctIndex = question.correctIndex();
		String correct = question.options().get(correctIndex);
		List<String> options = new ArrayList<>(question.options());
		options.remove(correctIndex);
		Collections.shuffle(options, this.random);
		options.add(target, correct);
		return new QuizQuestion(question.question(), List.copyOf(options), target, question.explanation());
	}

	private static boolean canMove(QuizQuestion question) {
		return question != null && question.options() != null && question.options().size() == OPTIONS
				&& question.correctIndex() != null && question.correctIndex() >= 0
				&& question.correctIndex() < OPTIONS;
	}

}
