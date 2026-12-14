# CS0122 Programming 1 | Final Exam Study Guide

Prepare to write Java code through 1D and 2D arrays. See the [Code Review](code-review.md) for examples and short explanations.

## What to study

| Topic | What you should be able to write |
| --- | --- |
| Program structure and console I/O | Match the public class to the file name, write `main`, and use `Scanner` to read integers, decimals, words, and whole lines. |
| Types, constants, and expressions | Choose suitable types, calculate using arithmetic and remainder, cast before division, and format results with `printf`. Use integer division and remainder to extract digits. |
| Decisions and validation | Write `if/else`, `else-if`, and `switch` with `break` and `default`. Combine conditions and check range endpoints. |
| Loops and control flow | Use `for` for known counts, `while` for validation or sentinel input, and `do-while` for menus. Trace `break`, `continue`, and `return`. |
| 1D arrays | Create, fill, update, and traverse arrays. Calculate totals, averages, minima, maxima, and counts. Search, copy, and reverse values. |
| 2D arrays | Traverse rows and columns, find row and column totals, update a cell, and search in row order. |
| `java.util.Arrays` | Print, copy, sort, search, compare, and fill 1D arrays. Print and compare nested arrays, and sort or fill one row at a time. |

## What to reopen from class

- [Selection lab](../weeks/week04/lab/index.html) for conditional branches and menu choices.
- [Loop lab](../weeks/week05/lab/index.html) and [repeating menu lab](../weeks/week06/lab/index.html) for validation, counters, sentinels, and menu state.
- [One-dimensional arrays](../weeks/week08/lab/index.html), [array operations](../weeks/week09/lab/index.html), and [matrices](../weeks/week10/lab/index.html) for traversal, statistics, and nested loops.
- [Grade management lab](../weeks/week11/lab/index.html) for persistent data and reports that reset their totals each time.

## Three study sessions

1. **Write short code from memory.** Create a class, read input, make a decision, and write a loop. Predict the output before running it.
2. **Combine patterns.** Trace one array loop by hand with columns for the index, current value, running total, count, and search result.
3. **Build a full console program.** Combine an array, a repeating menu, a report, and a validated update. Test each operation as you add it.

## How to start a coding question

1. Identify the inputs, outputs, range rules, and array dimensions.
2. Place stored data outside the menu loop. Start report counters fresh each time the report runs.
3. Get input and one operation working before you add the rest.
4. Compile and run. For `StudentCard.java`, use `javac StudentCard.java` and then `java StudentCard`. Fix the first reported compiler error, then compile again.
5. Run a normal case and a boundary case. For menus, test an update, run the report twice, then check invalid input and exit.

## Before you finish

- [ ] Use `i < array.length` and start reverse traversal at `array.length - 1`.
- [ ] Validate a user-facing position before subtracting 1.
- [ ] Cast before division and check for zero qualifying values.
- [ ] Initialize min and max from an actual element after checking that one exists.
- [ ] Read invalid input again and update the accepted count only for valid values.
- [ ] Stop at the first hit for first-match search. Visit every value for frequency.
- [ ] Reset row and column totals at the correct loop level.
- [ ] Verify the menu exits and its data survives between actions.
