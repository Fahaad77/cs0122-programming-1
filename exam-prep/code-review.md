# CS0122 Programming 1 | Code Review Through Arrays

Use these examples alongside the [Study Guide](study-guide.md). Sections 1 and 10 contain complete programs. Place the other snippets inside `main` and supply the variables stated above each snippet. Each snippet is a separate example.

## 1. Program structure and Scanner

Save this example as `OrderLabel.java`.

```java
import java.util.Scanner;

public class OrderLabel {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);

        String customer = input.nextLine();
        int quantity = input.nextInt();
        double unitPrice = input.nextDouble();

        System.out.println("Customer: " + customer);
        System.out.printf("Subtotal: %.2f SAR%n", unitPrice * quantity);
        input.close();
    }
}
```

`nextLine()` reads a full line, `next()` reads one word, and `nextInt()` and `nextDouble()` read numeric tokens. If you read a number on its own line and need a full name from the following line, use one `nextLine()` to consume the rest of the numeric line, then another to read the name. Use `print` to stay on the current line and `println` or `%n` to end it.

## 2. Arithmetic, formatting, and digit extraction

```java
final double VAT_RATE = 0.15;
double subtotal = 18.50;
double vat = subtotal * VAT_RATE;
System.out.printf("Total: %.2f SAR%n", subtotal + vat);

int sum = 17;
int count = 4;
double average = (double) sum / count;
System.out.printf("Average: %.2f%n", average);

int code = 583;
int hundreds = code / 100;
int tens = (code / 10) % 10;
int units = code % 10;
System.out.println(hundreds + " " + tens + " " + units);
```

`17 / 4` gives `4` with integer operands. Casting before the division gives `4.25`. Remainder `%` helps test divisibility and extract digits from a positive integer. Both `count++` and `++count` increment the counter. Inside an expression, `count++` supplies the old value and `++count` supplies the incremented value. Use `total += amount` for a running sum.

## 3. Decisions and switch

Given an integer `score`, check its range before the grade categories. An `else-if` ladder stops at the first true condition.

```java
if (score < 0 || score > 100) {
    System.out.println("Invalid score");
} else if (score >= 80) {
    System.out.println("High score");
} else if (score >= 60) {
    System.out.println("Pass");
} else {
    System.out.println("Fail");
}
```

Given an integer `choice`, use a `switch` for exact menu choices. In this form of `switch`, `break` ends the case. The surrounding loop, if any, reaches its own condition next.

```java
switch (choice) {
    case 1:
        System.out.println("View status");
        break;
    case 0:
        System.out.println("Goodbye");
        break;
    default:
        System.out.println("Invalid choice");
}
```

`score >= 0 && score <= 100` tests whether a value is inside the range. For a two-way output, a conditional expression can also choose a value, as in `String label = score >= 60 ? "Pass" : "Fail";` after validating the score. A bare `return;` inside `main` ends the whole program.

## 4. Loop patterns and validation

A counting loop does a known amount of work. This one prints four numbered lines.

```java
for (int item = 1; item <= 4; item++) {
    System.out.println("Item " + item);
}
```

Given a `Scanner input`, read again inside the validation loop. A `do-while` runs its body once before the condition is checked.

```java
int quantity = input.nextInt();
while (quantity < 1 || quantity > 5) {
    System.out.print("Enter 1 to 5: ");
    quantity = input.nextInt();
}

int choice;
do {
    System.out.print("1. Show quantity, 0. Exit: ");
    choice = input.nextInt();
    switch (choice) {
        case 1:
            System.out.println(quantity);
            break;
        case 0:
            break;
        default:
            System.out.println("Invalid choice");
    }
} while (choice != 0);
```

For sentinel input, read each value before deciding whether to stop or skip it. Here `-1` ends the loop, and zeros are skipped. The counter increases only for values that reach the last statement.

```java
int accepted = 0;
while (true) {
    int value = input.nextInt();
    if (value == -1) {
        break;
    }
    if (value == 0) {
        continue;
    }
    accepted++;
}
System.out.println(accepted);
```

Nested loops repeat the inner loop once per outer iteration. Print the newline after the inner loop to keep a grid on separate lines.

```java
for (int row = 1; row <= 2; row++) {
    for (int col = 1; col <= 3; col++) {
        System.out.printf("%4d", row * col);
    }
    System.out.println();
}
```

## 5. Read, update, and traverse an array

With a `Scanner input`, this reads three values, then replaces the first. An indexed loop can set values and report positions. An enhanced `for` gives each value directly.

```java
int[] readings = new int[3];
for (int i = 0; i < readings.length; i++) {
    readings[i] = input.nextInt();
}
readings[0] = 12;

for (int reading : readings) {
    System.out.println(reading);
}
```

You can initialize known values with `int[] readings = {12, 5, 9};`. The last valid index is `readings.length - 1`. Assigning to the enhanced-loop variable `reading` leaves the stored integers unchanged. If the user enters a position starting at 1, validate it against `1` through `readings.length`, then use `readings[position - 1]`.

## 6. Statistics, search, and reverse copying

Given a nonempty integer array `values` and an integer `target`, the statistics loop visits all values. A separate first-match loop can stop early. Initialize min and max from the first element so the code works with all-negative or all-positive data.

```java
int sum = 0;
int min = values[0];
int max = values[0];
int matches = 0;
for (int value : values) {
    sum += value;
    if (value < min) {
        min = value;
    }
    if (value > max) {
        max = value;
    }
    if (value == target) {
        matches++;
    }
}
double average = (double) sum / values.length;
System.out.printf("Sum %d, min %d, max %d, average %.2f%n", sum, min, max, average);

int firstIndex = -1;
for (int i = 0; i < values.length; i++) {
    if (values[i] == target) {
        firstIndex = i;
        break;
    }
}
System.out.printf("First index %d, matches %d%n", firstIndex, matches);
```

For a reverse copy, allocate a second array and map destination index `i` to source index `length - 1 - i`.

```java
int[] reversed = new int[values.length];
for (int i = 0; i < values.length; i++) {
    reversed[i] = values[values.length - 1 - i];
}
```

`int[] copy = values;` makes both variables refer to the same array. For an independent copy in the same order, allocate the new array and assign `copy[i] = values[i]` in a loop. To reverse the original in place, swap opposite elements with a temporary variable and stop after `values.length / 2` swaps.

## 7. Fixed capacity and valid entries

An array can be longer than the portion filled with meaningful data. This snippet assumes a `Scanner input` and reads up to four valid choices between 1 and 9. Zero stops the loop.

```java
int[] history = new int[4];
int used = 0;
while (used < history.length) {
    int value = input.nextInt();
    if (value == 0) {
        break;
    }
    if (value < 1 || value > 9) {
        System.out.println("Try again");
        continue;
    }
    history[used] = value;
    used++;
}

for (int i = 0; i < used; i++) {
    System.out.println(history[i]);
}
```

The valid history occupies indexes 0 through `used - 1`. For a game with multiple rounds, create the history and reset `used` inside the round loop. A cart uses a different pattern. Each index always represents the same product in the name, price, and quantity arrays. Keep those arrays outside the menu so cart changes persist.

## 8. Matrix totals, updates, and searches

Here the rows are `{2, 1, 3}` and `{4, 0, 5}`. The row totals are 6 and 9, and the column totals are 6, 1, and 8.

```java
int[][] grid = {{2, 1, 3}, {4, 0, 5}};
int grandTotal = 0;

for (int row = 0; row < grid.length; row++) {
    int rowTotal = 0;
    for (int col = 0; col < grid[row].length; col++) {
        rowTotal += grid[row][col];
    }
    grandTotal += rowTotal;
    System.out.println("Row " + (row + 1) + " total: " + rowTotal);
}

for (int col = 0; col < grid[0].length; col++) {
    int columnTotal = 0;
    for (int row = 0; row < grid.length; row++) {
        columnTotal += grid[row][col];
    }
    System.out.println("Column " + (col + 1) + " total: " + columnTotal);
}

int cells = grid.length * grid[0].length;
System.out.printf("Grand total %d, average %.2f%n", grandTotal, (double) grandTotal / cells);
```

The column loop and cell count assume a nonempty rectangular grid. To read a matrix from the keyboard, assign `grid[row][col] = input.nextInt()` inside the nested loops, after validating the incoming value if needed. To update one cell, check both user-facing coordinates and then use `grid[room - 1][slot - 1]`. When looking for the best column, scanning from left to right and updating the best only on a strict `>` keeps the earliest column in a tie.

To find the first zero in row order, save both indexes. The inner `break` exits the inner loop, and the outer condition then prevents another row from being searched.

```java
int foundRow = -1;
int foundCol = -1;
for (int row = 0; row < grid.length && foundRow == -1; row++) {
    for (int col = 0; col < grid[row].length; col++) {
        if (grid[row][col] == 0) {
            foundRow = row;
            foundCol = col;
            break;
        }
    }
}
if (foundRow >= 0) {
    System.out.printf("Row %d, column %d%n", foundRow + 1, foundCol + 1);
} else {
    System.out.println("No zero found");
}
```

## 9. Arrays utilities

Add `import java.util.Arrays;` above the class. Use these utilities when the question calls for them.

```java
int[] numbers = {7, 2, 9};
int[] sorted = Arrays.copyOf(numbers, numbers.length);
Arrays.sort(sorted);
System.out.println(Arrays.toString(sorted));
System.out.println(Arrays.binarySearch(sorted, 7) >= 0);
System.out.println(Arrays.equals(numbers, sorted));

int[] placeholders = new int[3];
Arrays.fill(placeholders, -1);
System.out.println(Arrays.toString(placeholders));
```

`sort` and `fill` modify the array passed to them. `copyOf` returns a separate 1D array. `equals` checks whether the values occur in the same order. Binary search requires sorted input. An absent target produces a negative result, and duplicate values can produce any matching index.


To sort manually, compare the current element to the remaining elements. Swap whenever you find a smaller value. After the inner loop, the current position holds the smallest value from that part of the array.

```java
int[] numbers = {7, 2, 9};
for (int i = 0; i < numbers.length - 1; i++) {
    for (int j = i + 1; j < numbers.length; j++) {
        if (numbers[i] > numbers[j]) {
            int temporary = numbers[i];
            numbers[i] = numbers[j];
            numbers[j] = temporary;
        }
    }
}
System.out.println(Arrays.toString(numbers));
```

```java
int[][] scores = {{6, 2}, {1, 4}};
for (int[] row : scores) {
    Arrays.sort(row);
}
int[][] expected = {{2, 6}, {1, 4}};
System.out.println(Arrays.deepToString(scores));
System.out.println(Arrays.deepEquals(scores, expected));
```

The enhanced loop variable refers to each row array, so sorting it updates the matrix row. Use `deepToString` to display nested values and `deepEquals` to compare them. To fill a 2D integer array with one value, use `Arrays.fill(row, value)` for each row. To make an independent matrix copy, create a new outer array and copy each row separately.

## 10. Worked system — locker tracker

This small system combines persistent data, a repeating menu, a report, and a validated update. Save it as `LockerTracker.java`. A new `int` array starts with zeros, so all lockers begin free.

```java
import java.util.Scanner;

public class LockerTracker {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int[] lockers = new int[4];
        int choice;

        do {
            System.out.println("1. List lockers");
            System.out.println("2. Change locker status");
            System.out.println("0. Exit");
            choice = input.nextInt();

            switch (choice) {
                case 1: {
                    int free = 0;
                    for (int i = 0; i < lockers.length; i++) {
                        String status = lockers[i] == 0 ? "Free" : "In use";
                        System.out.println((i + 1) + ". " + status);
                        if (lockers[i] == 0) {
                            free++;
                        }
                    }
                    System.out.println("Free lockers: " + free);
                    break;
                }
                case 2: {
                    System.out.print("Locker number: ");
                    int number = input.nextInt();
                    if (number < 1 || number > lockers.length) {
                        System.out.println("Invalid locker");
                        break;
                    }

                    System.out.print("0 = Free, 1 = In use: ");
                    int status = input.nextInt();
                    while (status < 0 || status > 1) {
                        System.out.print("Enter 0 or 1: ");
                        status = input.nextInt();
                    }
                    lockers[number - 1] = status;
                    break;
                }
                case 0:
                    System.out.println("Goodbye");
                    break;
                default:
                    System.out.println("Invalid choice");
            }
        } while (choice != 0);

        input.close();
    }
}
```

The array lives outside the menu loop. The free count starts at zero each time the list is printed. The update validates the locker number before reading a status or accessing the array. With input `1 2 0 2 2 9 1 1 0`, the program lists four free lockers, rejects locker 0, then rejects status 9 for locker 2 and accepts status 1. The second listing shows three free lockers before the program exits.
