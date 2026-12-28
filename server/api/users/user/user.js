

/**
 * Input values for creating a user entity.
 *
 * @typedef {Object} UserData
 * @property {string} [id] - User ID; generated when omitted.
 * @property {string} username - User's username.
 * @property {string} password - Password accepted by the password validator.
 * @property {string} email - User's email address.
 * @property {string} [createdOn] - Creation timestamp; defaults to a locale-formatted timestamp.
 * @property {string} [role="reader"] - User's role.
 * @property {string} [lastLogin] - Last-login timestamp; defaults to a locale-formatted timestamp.
 */

/**
 * Public API exposed by a user entity.
 *
 * @typedef {Object} UserEntity
 * @property {() => string} getId - Returns the user ID.
 * @property {() => string} getUsername - Returns the username.
 * @property {() => string} getPassword - Returns the password value.
 * @property {() => string} getCreatedOn - Returns the creation timestamp.
 * @property {() => string} getRole - Returns the user's role.
 * @property {() => string} getEmail - Returns the email address.
 * @property {() => string} getLastLogin - Returns the last-login timestamp.
 * @property {() => void} changeRoleToReader - Changes the role to reader.
 * @property {() => void} changeRoleToModerator - Changes the role to moderator.
 * @property {() => void} changeRoleToAdmin - Changes the role to admin.
 * @property {(username: string) => void} setUsername - Replaces the username.
 * @property {(password: string) => void} setPassword - Replaces the password value.
 * @property {(email: string) => void} setEmail - Replaces the email address.
 * @property {(lastLogin: string) => void} setLastLogin - Replaces the last-login timestamp.
 * @property {() => UserData} toObject - Returns the current user values as a plain object.
 */

/**
 * Creates user entities with validated initial values and controlled updates.
 *
 * @param {Object} dependencies - Utilities used to generate and validate user fields.
 * @param {Object} dependencies.modules - Shared ID, password, and email utilities.
 * @param {() => string} dependencies.modules.createId - Generates a user ID.
 * @param {(id: string) => boolean} dependencies.modules.isValidId - Validates a user ID.
 * @param {(password: string) => boolean} dependencies.modules.isValidPassword - Validates a password.
 * @param {(email: string) => boolean} dependencies.modules.isValidEmail - Validates an email address.
 * @returns {(userData: UserData) => UserEntity} A factory that creates user entities.
 */
const buildMakeUser = ({modules} ) => {
 /**
  * Builds a user entity after applying defaults and validating its initial values.
  *
  * @param {UserData} userData - Values used to initialize the user.
  * @returns {UserEntity} A frozen interface whose methods update private entity state.
  * @throws {Error} If the ID or email is invalid, a required field is missing, or the password is invalid.
  */
 const  makeUser = ({
    id = modules.createId(),
    username,
    password,
    createdOn = new Date().toLocaleString('en-GB', {
      hour12: false,
    }),
    role = "reader",
    email,
    lastLogin = new Date().toLocaleString('en-GB', {
      hour12: false,
    }),
  }) => {
    // Validate the ID first, then the required account fields, before exposing the entity.
    if (!modules.isValidId(id)) {
      throw new Error("User must have a valid id.");
    }
    if (!username) {
      throw new Error("User must have a Username");
    }
    if (!password) {
      throw new Error("User must have a password");
    }
    if (!modules.isValidPassword(password)) {
      throw new Error("User Password is invalid");
    }
    if (!role) {
      throw new Error("User must have a Role");
    }
    if (!modules.isValidEmail(email)) {
      throw new Error("User must have a valid Email");
    }

    // Freeze the method interface while allowing methods to update these captured values.
    return Object.freeze({
      getId: () => id,
      getUsername: () => username,
      getPassword: () => password,
      getCreatedOn: () => createdOn,
      getRole: () => role,
      getEmail: () => email,
      getLastLogin: () => lastLogin,

      changeRoleToReader: () => {
        role = "reader";
      },
      changeRoleToModerator: () => {
        role = "moderator";
      },
      changeRoleToAdmin: () => {
        role = "admin";
      },
      setUsername: (newUsername) => {
        username = newUsername;
      },
      setPassword: (newPassword) => {
        password = newPassword;
      },
      setEmail: (newEmail) => {
        email = newEmail;
      },
      setLastLogin: (newLogin) => {
        lastLogin = newLogin;
      },
      toObject:()=>{
        return {
          id,
          username,
          password,
          createdOn,
          email,
          role,
          lastLogin
        }
      }
    });
  };
  return makeUser
};
export default  buildMakeUser