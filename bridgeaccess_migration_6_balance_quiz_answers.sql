-- BridgeAccess migration 6: balance the position of correct quiz answers
--
-- Gemini rarely put the correct answer last: in December 2026 the live catalogue had
-- A 17, B 39, C 24 and D 0 of 80 questions, so always choosing B passed many quizzes.
-- New packages are now shuffled by the server (QuizShuffler). This script fixes the
-- questions that already exist.
--
-- Each question's correct option moves to a position derived from the question's id
-- (spread evenly over A-D, but not predictable from one question to the next). The other
-- options keep their order. Question text, options and explanations do not change.
-- Saved quiz answers are remapped, so each one still points at the option the learner
-- chose, and its is_correct value stays true or false as before.
--
-- Safe to run more than once: a question already at its position is left alone.
--
-- After running it, re-download packages on any device that already had them, so offline
-- quizzes use the new order.

with moves as (
  select id,
         correct_index as old_ci,
         (((hashtext(id::text) % 4) + 4) % 4)::smallint as new_ci
    from app.quiz_questions
   where cardinality(options) = 4
     and correct_index <> ((hashtext(id::text) % 4) + 4) % 4
),
remapped_answers as (
  update app.quiz_answers a
     set selected_index = case
           when a.selected_index = m.old_ci then m.new_ci
           else (a.selected_index - (a.selected_index > m.old_ci)::int)
                + ((a.selected_index - (a.selected_index > m.old_ci)::int) >= m.new_ci)::int
         end
    from moves m
   where a.question_id = m.id
  returning a.id
)
update app.quiz_questions q
   set options = (q.options[1:m.old_ci] || q.options[m.old_ci + 2:4])[1:m.new_ci]
                 || q.options[m.old_ci + 1]
                 || (q.options[1:m.old_ci] || q.options[m.old_ci + 2:4])[m.new_ci + 1:3],
       correct_index = m.new_ci
  from moves m
 where q.id = m.id;
