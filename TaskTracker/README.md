# Task Tracker CLI (Java)

A zero-dependency command-line task manager written in pure Java that persists tasks locally in `tasks.json` using native `java.nio.file` I/O and custom JSON serialization.

Built as a solution to the [Task Tracker](https://roadmap.sh/projects/task-tracker) project on roadmap.sh.

## Features

- Add, update, and delete tasks by ID.
- Track task lifecycle states: `todo`, `in-progress`, and `done`.
- List all tasks or filter by status (`todo`, `in-progress`, `done`).
- Automatically creates `tasks.json` in the working directory and tracks `createdAt` / `updatedAt` timestamps.
- Zero external libraries or frameworks.

## Prerequisites

- Java Development Kit (JDK 21 or higher)
- Apache Maven *(optional — can also compile directly with `javac`)*

## Project Structure

```text
TaskTracker/
├── pom.xml
├── README.md
└── src/main/java/com/mycompany/tasktracker/
    ├── TaskTracker.java   # CLI entry point and command dispatcher
    ├── TaskManager.java   # Task lifecycle logic and JSON file persistence
    └── Task.java          # Task domain model
```

## Getting Started

Clone the monorepo and move into the project directory:

```bash
git clone https://github.com/karim17-xd/100ProjectBackend.git
cd 100ProjectBackend/TaskTracker
```

### Compile

With Maven:

```bash
mvn compile
```

Or directly with `javac`:

```bash
javac -d target/classes src/main/java/com/mycompany/tasktracker/*.java
```

### Run

```bash
java -cp target/classes com.mycompany.tasktracker.TaskTracker <command> [arguments...]
```

*(Optional)* Create a shell alias:

```bash
alias task-cli='java -cp target/classes com.mycompany.tasktracker.TaskTracker'
```

## Command Reference & Sample Output

```bash
# Add a task
task-cli add "Buy groceries"
# Task added successfully (ID: 1)

# Update a task description
task-cli update 1 "Buy groceries and cook dinner"

# Mark task status
task-cli mark-in-progress 1
task-cli mark-done 1

# Delete a task
task-cli delete 1

# List tasks (all or filtered by status)
task-cli list
task-cli list todo
task-cli list in-progress
task-cli list done
```

## Roadmap.sh Project URL

[https://roadmap.sh/projects/task-tracker](https://roadmap.sh/projects/task-tracker)
