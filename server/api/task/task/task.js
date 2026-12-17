/**
 * Status values supported by the task entity.
 *
 * @type {ReadonlyArray<"todo"|"in_progress"|"done">}
 */
const STATUSES = Object.freeze(["todo", "in_progress", "done"]);

/**
 * Task status values accepted by the entity.
 *
 * @typedef {"todo"|"in_progress"|"done"} TaskStatus
 */

/**
 * Values used to create a task.
 *
 * @typedef {Object} TaskData
 * @property {string} [id] - Task ID; generated when omitted.
 * @property {string} userId - ID of the user who owns the task.
 * @property {string} title - Non-empty task title; surrounding whitespace is trimmed.
 * @property {string|null} [description=null] - Optional task description.
 * @property {TaskStatus} [status="todo"] - Task status.
 * @property {number|null} [priority=null] - Optional priority from 1 through 3.
 * @property {string|number|Date|null} [dueDate=null] - Optional due date.
 * @property {string|null} [completedAt=null] - Completion timestamp for a done task.
 * @property {number} [position=0] - Non-negative task ordering position.
 * @property {string} [createdOn] - Creation timestamp; defaults to the current time.
 * @property {string|null} [updatedOn=null] - Last update timestamp.
 */

/**
 * Public API exposed by a task entity.
 *
 * @typedef {Object} TaskEntity
 * @property {() => string} getId - Returns the task ID.
 * @property {() => string} getUserId - Returns the owner's user ID.
 * @property {() => string} getTitle - Returns the task title.
 * @property {() => (string|null)} getDescription - Returns the task description.
 * @property {() => TaskStatus} getStatus - Returns the task status.
 * @property {() => (number|null)} getPriority - Returns the task priority.
 * @property {() => (string|number|Date|null)} getDueDate - Returns the due date.
 * @property {() => (string|null)} getCompletedAt - Returns the completion timestamp.
 * @property {() => number} getPosition - Returns the task's ordering position.
 * @property {() => string} getCreatedOn - Returns the creation timestamp.
 * @property {() => (string|null)} getUpdatedOn - Returns the last update timestamp.
 * @property {() => boolean} isDone - Indicates whether the task is done.
 * @property {() => boolean} isOverdue - Indicates whether the task is overdue.
 * @property {(value: string) => void} setTitle - Updates the title after validation.
 * @property {(value: string|null) => void} setDescription - Updates the description.
 * @property {(value: TaskStatus) => void} setStatus - Updates status and completion time.
 * @property {(value: number|null) => void} setPriority - Updates the priority after validation.
 * @property {(value: string|number|Date|null) => void} setDueDate - Updates the due date after validation.
 * @property {(value: number) => void} setPosition - Updates the ordering position after validation.
 * @property {() => void} setUpdatedOn - Sets the update timestamp to the current time.
 * @property {() => TaskData} toObject - Returns a plain object containing the task data.
 */

/**
 * Creates a task factory using the supplied ID utilities.
 *
 * @param {Object} dependencies - Task factory dependencies.
 * @param {Object} dependencies.modules - Shared module utilities.
 * @param {() => string} dependencies.modules.createId - Generates a task ID.
 * @param {(id: string) => boolean} dependencies.modules.isValidId - Validates a task ID.
 * @returns {(taskData: TaskData) => TaskEntity} Factory that creates validated task entities.
 */
const buildMakeTask = ({ modules }) => {
  // Produce timestamps in a consistent, timezone-qualified format.
  const nowISO = () => new Date().toISOString();

  // Reject status values that are not supported by the task model.
  const validateStatus = (status) => {
    if (!STATUSES.includes(status)) {
      throw new Error(`Task status must be one of: ${STATUSES.join(", ")}`);
    }
  };

  // Priority is optional; when present it must be an integer from 1 to 3.
  const validatePriority = (priority) => {
    if (priority === null || priority === undefined) return;
    if (!Number.isInteger(priority) || priority < 1 || priority > 3) {
      throw new Error("Task priority must be 1, 2 or 3");
    }
  };

  // Due dates are optional; reject values that cannot be parsed as dates.
  const validateDueDate = (dueDate) => {
    if (dueDate === null || dueDate === undefined) return;
    if (Number.isNaN(new Date(dueDate).getTime())) {
      throw new Error("Task due date is invalid");
    }
  };

  // Position determines ordering and must be a non-negative integer.
  const validatePosition = (position) => {
    if (!Number.isInteger(position) || position < 0) {
      throw new Error("Task position must be a non-negative integer");
    }
  };

  /**
   * Builds a task entity after applying defaults and validating its fields.
   *
   * @param {TaskData} taskData - Initial task values.
   * @returns {TaskEntity} Frozen task interface with controlled state updates.
   * @throws {Error} If an ID, required field, status, priority, due date, or position is invalid.
   */
  const makeTask = ({
    id = modules.createId(),
    userId,
    title,
    description = null,
    status = "todo",
    priority = null,
    dueDate = null,
    completedAt = null,
    position = 0,
    createdOn = nowISO(),
    updatedOn = null,
  }) => {
    if (!id) {
      throw new Error("Task must have an Id");
    }
    if (!modules.isValidId(id)) {
      throw new Error("The id is invalid");
    }
    if (!userId) {
      throw new Error("Task must have a userId");
    }
    if (typeof title !== "string" || !title.trim()) {
      throw new Error("Task must have a title");
    }
    validateStatus(status);
    validatePriority(priority);
    validateDueDate(dueDate);
    validatePosition(position);

    title = title.trim();
    priority = priority ?? null;
    dueDate = dueDate ?? null;
    description = description ?? null;

    // completedAt always agrees with status.
    // Preserve a supplied timestamp for existing completed tasks; otherwise use now.
    if (status === "done") {
      completedAt = completedAt ?? nowISO();
    } else {
      completedAt = null;
    }

    // Freeze the public interface while keeping entity state mutable through its methods.
    return Object.freeze({
      getId: () => id,
      getUserId: () => userId,
      getTitle: () => title,
      getDescription: () => description,
      getStatus: () => status,
      getPriority: () => priority,
      getDueDate: () => dueDate,
      getCompletedAt: () => completedAt,
      getPosition: () => position,
      getCreatedOn: () => createdOn,
      getUpdatedOn: () => updatedOn,
      isDone: () => status === "done",
      // An unfinished task is overdue when its due date is earlier than the current time.
      isOverdue: () =>
        status !== "done" && dueDate !== null && new Date(dueDate) < new Date(),
      setTitle: (value) => {
        if (typeof value !== "string" || !value.trim()) {
          throw new Error("Task must have a title");
        }
        title = value.trim();
      },
      setDescription: (value) => {
        description = value ?? null;
      },
      setStatus: (value) => {
        validateStatus(value);
        status = value;
        // Completing a task records the current time; reopening it clears completion time.
        completedAt = value === "done" ? nowISO() : null;
      },
      setPriority: (value) => {
        validatePriority(value);
        priority = value ?? null;
      },
      setDueDate: (value) => {
        validateDueDate(value);
        dueDate = value ?? null;
      },
      setPosition: (value) => {
        validatePosition(value);
        position = value;
      },
      setUpdatedOn: () => {
        updatedOn = nowISO();
      },
      toObject: () => {
        return {
          id,
          userId,
          title,
          description,
          status,
          priority,
          dueDate,
          completedAt,
          position,
          createdOn,
          updatedOn,
        };
      },
    });
  };

  return makeTask;
};

/** Export supported task status values for use by callers and persistence code. */
export { STATUSES };
export default buildMakeTask;