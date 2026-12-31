# Expense Tracker CLI (Java)

A lightweight, zero-dependency Command Line Interface (CLI) application built in pure Java to manage personal finances. It allows users to track expenses, categorize spending, set monthly budgets with automatic threshold warnings, and export financial records to CSV—all persisted locally in JSON format.

This project is a solution to the [Expense Tracker](https://roadmap.sh/projects/expense-tracker) challenge on roadmap.sh.

## Features

- **Core Expense Management:** Add, update, delete, and list expenses with unique IDs and automatic timestamps (`YYYY-MM-DD`).
- **Financial Summaries:** View total expenses overall or filter the summary for a specific month of the current year.
- **Category Filtering:** Assign categories to expenses (defaults to `General`) and filter the expense list by category.
- **Monthly Budgets:** Set spending limits per month and receive automatic warnings when expenses exceed the configured budget.
- **CSV Export:** Export all recorded expenses into a standard `.csv` file.
- **Zero External Dependencies:** Built entirely with standard Java (`java.nio.file`, `java.time`) including custom JSON serialization and parsing.
- **Input Validation:** Handles invalid numeric inputs, negative or zero amounts, missing flags, invalid months, and non-existent IDs.

## Prerequisites

- Java Development Kit (JDK 21 or higher)
- Apache Maven *(optional — can also compile directly with `javac`)*

## Project Structure

```text
ExpenseTrackerManager/
├── pom.xml
├── README.md
└── src/main/java/com/mycompany/mainexpensetracker/
    ├── MainExpenseTracker.java      # CLI entry point and flag parser
    ├── ExpenseTrackerManger.java    # Core business logic, persistence, and CSV export
    └── ExpenseTracker.java          # Expense data model and JSON/CSV serialization
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/karim17-xd/100ProjectBackend.git
cd 100ProjectBackend/ExpenseTrackerManager
```

### 2. Compile the Project

With Maven:

```bash
mvn compile
```

Or directly with `javac`:

```bash
javac -d target/classes src/main/java/com/mycompany/mainexpensetracker/*.java
```

### 3. Run the CLI

```bash
java -cp target/classes com.mycompany.mainexpensetracker.MainExpenseTracker <command> [options]
```

*(Optional)* Add a shell alias for shorter commands:

```bash
alias tracker='java -cp "$(pwd)/target/classes" com.mycompany.mainexpensetracker.MainExpenseTracker'
```

## Usage & Sample Output

### Add, Update, and Delete Expenses

```bash
tracker add --description "Lunch" --amount 20 --category "Food"
# Expense added successfully (ID: 1)

tracker update --id 1 --description "Dinner" --amount 25 --category "Food"
# Expense updated successfully (ID: 1)

tracker delete --id 1
# Expense deleted successfully
```

### List Expenses

```bash
tracker list
# ID   Date         Description          Category     Amount
# 1    2026-12-23   Lunch                Food         $20
# 2    2026-12-23   Bus Ticket           Transport    $10

tracker list --category "Food"
```

### View Summary & Set Monthly Budgets

```bash
tracker summary
# Total expenses: $30

tracker summary --month 12
# Total expenses for December: $30

tracker budget --month 12 --amount 100
# Budget for December set to $100
```

If an expense pushes the monthly total over the limit, a warning is printed automatically:

```text
Warning: You have exceeded your December budget of $100 (Current total: $120)
```

### Export to CSV

```bash
tracker export --file my_expenses.csv
# Expenses exported to /path/to/my_expenses.csv
```

## Roadmap.sh Project URL

[https://roadmap.sh/projects/expense-tracker](https://roadmap.sh/projects/expense-tracker)
