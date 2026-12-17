import buildMakeArticle from "../../server/api/articles/article/article.js";
import { expect } from "chai";

describe("buildMakeArticle", () => {
  const VALID_ID = "valid-id-123";
  let modules;
  let makeArticle;
  let createIdCalls;
  let isValidIdCalls;

  const validProps = (overrides = {}) => ({
    id: VALID_ID,
    authorId: "author-1",
    title: "My title",
    content: "My content",
    imageUrl: "https://example.com/image.png",
    createdOn: "2026-01-01T00:00:00.000Z",
    lastEditedOn: "2026-01-02T00:00:00.000Z",
    ...overrides,
  });

  beforeEach(() => {
    createIdCalls = 0;
    isValidIdCalls = [];
    modules = {
      createId: () => {
        createIdCalls++;
        return "generated-id-456";
      },
      isValidId: (id) => {
        isValidIdCalls.push(id);
        return typeof id === "string" && id.length > 0 && id !== "invalid";
      },
    };
    makeArticle = buildMakeArticle({ modules });
  });

  describe("factory", () => {
    it("returns a function", () => {
      expect(makeArticle).to.be.a("function");
    });

    it("exports buildMakeArticle as the default export", () => {
      expect(buildMakeArticle).to.be.a("function");
    });
  });

  describe("validation", () => {
    it("creates an article when all fields are valid", () => {
      expect(() => makeArticle(validProps())).not.to.throw();
    });

    it("throws when id is invalid according to modules.isValidId", () => {
      expect(() => makeArticle(validProps({ id: "invalid" }))).to.throw(
        "The id is invalid"
      );
    });

    it("calls modules.isValidId with the provided id", () => {
      makeArticle(validProps());
      expect(isValidIdCalls).to.deep.equal([VALID_ID]);
    });

    it("throws when id is an empty string (explicitly provided)", () => {
      expect(() => makeArticle(validProps({ id: "" }))).to.throw(
        "Article must have an Id"
      );
    });

    it("throws when id is null", () => {
      expect(() => makeArticle(validProps({ id: null }))).to.throw(
        "Article must have an Id"
      );
    });

    it("throws when generated id is falsy", () => {
      modules.createId = () => "";
      const make = buildMakeArticle({ modules });
      const { id, ...rest } = validProps();
      expect(() => make(rest)).to.throw("Article must have an Id");
    });

    it("throws when authorId is missing", () => {
      expect(() => makeArticle(validProps({ authorId: undefined }))).to.throw(
        "Article must have an authorId"
      );
    });

    it("throws when authorId is empty", () => {
      expect(() => makeArticle(validProps({ authorId: "" }))).to.throw(
        "Article must have an authorId"
      );
    });

    it("throws when content is missing", () => {
      expect(() => makeArticle(validProps({ content: undefined }))).to.throw(
        "Article must have content"
      );
    });

    it("throws when content is empty", () => {
      expect(() => makeArticle(validProps({ content: "" }))).to.throw(
        "Article must have content"
      );
    });

    it("throws when title is missing", () => {
      expect(() => makeArticle(validProps({ title: undefined }))).to.throw(
        "Article must have a title"
      );
    });

    it("throws when title is empty", () => {
      expect(() => makeArticle(validProps({ title: "" }))).to.throw(
        "Article must have a title"
      );
    });

    it("throws when imageUrl is missing", () => {
      expect(() => makeArticle(validProps({ imageUrl: undefined }))).to.throw(
        "Article must have an image url"
      );
    });

    it("throws when imageUrl is empty", () => {
      expect(() => makeArticle(validProps({ imageUrl: "" }))).to.throw(
        "Article must have an image url"
      );
    });

    it("throws when called with no arguments at all", () => {
      expect(() => makeArticle({})).to.throw();
    });

    it("validates id before other fields (id error wins)", () => {
      expect(() =>
        makeArticle({ id: "invalid", authorId: "", title: "", content: "" })
      ).to.throw("The id is invalid");
    });

    it("validates in order: authorId, then content, then title, then imageUrl", () => {
      const empty = { id: VALID_ID };
      expect(() => makeArticle(empty)).to.throw("Article must have an authorId");
      expect(() => makeArticle({ ...empty, authorId: "a" })).to.throw(
        "Article must have content"
      );
      expect(() => makeArticle({ ...empty, authorId: "a", content: "c" })).to.throw(
        "Article must have a title"
      );
      expect(() =>
        makeArticle({ ...empty, authorId: "a", content: "c", title: "t" })
      ).to.throw("Article must have an image url");
    });
  });

  describe("id defaults", () => {
    it("uses modules.createId() when no id is provided", () => {
      const { id, ...rest } = validProps();
      const article = makeArticle(rest);
      expect(createIdCalls).to.equal(1);
      expect(article.getId()).to.equal("generated-id-456");
    });

    it("validates the generated id with modules.isValidId", () => {
      const { id, ...rest } = validProps();
      makeArticle(rest);
      expect(isValidIdCalls).to.deep.equal(["generated-id-456"]);
    });

    it("throws when the generated id is invalid", () => {
      modules.createId = () => "invalid";
      const make = buildMakeArticle({ modules });
      const { id, ...rest } = validProps();
      expect(() => make(rest)).to.throw("The id is invalid");
    });

    it("does not call modules.createId() when an id is provided", () => {
      makeArticle(validProps());
      expect(createIdCalls).to.equal(0);
    });
  });

  describe("date defaults", () => {
    it("defaults createdOn to the current time as an ISO string", () => {
      const before = Date.now();
      const { createdOn, ...rest } = validProps();
      const article = makeArticle(rest);
      const after = Date.now();

      const value = article.getCreatedOn();
      expect(new Date(value).toISOString()).to.equal(value);
      expect(new Date(value).getTime()).to.be.at.least(before);
      expect(new Date(value).getTime()).to.be.at.most(after);
    });

    it("defaults lastEditedOn to the current time as an ISO string", () => {
      const before = Date.now();
      const { lastEditedOn, ...rest } = validProps();
      const article = makeArticle(rest);
      const after = Date.now();

      const value = article.getLastEditedOn();
      expect(new Date(value).toISOString()).to.equal(value);
      expect(new Date(value).getTime()).to.be.at.least(before);
      expect(new Date(value).getTime()).to.be.at.most(after);
    });

    it("uses the provided createdOn and lastEditedOn when given", () => {
      const article = makeArticle(validProps());
      expect(article.getCreatedOn()).to.equal("2026-01-01T00:00:00.000Z");
      expect(article.getLastEditedOn()).to.equal("2026-01-02T00:00:00.000Z");
    });
  });

  describe("getters", () => {
    it("getId returns the id", () => {
      expect(makeArticle(validProps()).getId()).to.equal(VALID_ID);
    });

    it("getAuthorsId returns the authorId", () => {
      expect(makeArticle(validProps()).getAuthorsId()).to.equal("author-1");
    });

    it("getTitle returns the title", () => {
      expect(makeArticle(validProps()).getTitle()).to.equal("My title");
    });

    it("getContent returns the content", () => {
      expect(makeArticle(validProps()).getContent()).to.equal("My content");
    });

    it("getImageUrl returns the imageUrl", () => {
      expect(makeArticle(validProps()).getImageUrl()).to.equal(
        "https://example.com/image.png"
      );
    });

    it("getCreatedOn returns createdOn", () => {
      expect(makeArticle(validProps()).getCreatedOn()).to.equal(
        "2026-01-01T00:00:00.000Z"
      );
    });

    it("getLastEditedOn returns lastEditedOn", () => {
      expect(makeArticle(validProps()).getLastEditedOn()).to.equal(
        "2026-01-02T00:00:00.000Z"
      );
    });
  });

  describe("setters", () => {
    it("setTitle updates the title", () => {
      const article = makeArticle(validProps());
      article.setTitle("New title");
      expect(article.getTitle()).to.equal("New title");
    });

    it("setContent updates the content", () => {
      const article = makeArticle(validProps());
      article.setContent("New content");
      expect(article.getContent()).to.equal("New content");
    });

    it("setImageUrl updates the imageUrl", () => {
      const article = makeArticle(validProps());
      article.setImageUrl("https://example.com/new.png");
      expect(article.getImageUrl()).to.equal("https://example.com/new.png");
    });

    it("setters do not affect other fields", () => {
      const article = makeArticle(validProps());
      article.setTitle("New title");
      article.setContent("New content");
      article.setImageUrl("https://example.com/new.png");

      expect(article.getId()).to.equal(VALID_ID);
      expect(article.getAuthorsId()).to.equal("author-1");
      expect(article.getCreatedOn()).to.equal("2026-01-01T00:00:00.000Z");
      expect(article.getLastEditedOn()).to.equal("2026-01-02T00:00:00.000Z");
    });

    it("setters do not automatically update lastEditedOn", () => {
      const article = makeArticle(validProps());
      article.setTitle("New title");
      expect(article.getLastEditedOn()).to.equal("2026-01-02T00:00:00.000Z");
    });

    it("setters do not validate input (current behavior: accepts empty values)", () => {
      const article = makeArticle(validProps());
      article.setTitle("");
      article.setContent("");
      article.setImageUrl("");
      expect(article.getTitle()).to.equal("");
      expect(article.getContent()).to.equal("");
      expect(article.getImageUrl()).to.equal("");
    });
  });

  describe("setLastEditedOn", () => {
    it("updates lastEditedOn to a new value", () => {
      const article = makeArticle(validProps());
      article.setLastEditedOn();
      expect(article.getLastEditedOn()).not.to.equal("2026-01-02T00:00:00.000Z");
    });

    it("uses the en-GB 24-hour format (DD/MM/YYYY, HH:MM:SS)", () => {
      const article = makeArticle(validProps());
      article.setLastEditedOn();
      expect(article.getLastEditedOn()).to.match(
        /^\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}:\d{2}$/
      );
    });

    it("does not include AM/PM markers", () => {
      const article = makeArticle(validProps());
      article.setLastEditedOn();
      expect(article.getLastEditedOn()).not.to.match(/am|pm/i);
    });

    it("does not change createdOn", () => {
      const article = makeArticle(validProps());
      article.setLastEditedOn();
      expect(article.getCreatedOn()).to.equal("2026-01-01T00:00:00.000Z");
    });

    it("is reflected in toObject", () => {
      const article = makeArticle(validProps());
      article.setLastEditedOn();
      expect(article.toObject().lastEditedOn).to.equal(article.getLastEditedOn());
    });
  });

  describe("toObject", () => {
    it("returns all fields as a plain object", () => {
      const article = makeArticle(validProps());
      expect(article.toObject()).to.deep.equal({
        id: VALID_ID,
        authorId: "author-1",
        title: "My title",
        content: "My content",
        imageUrl: "https://example.com/image.png",
        createdOn: "2026-01-01T00:00:00.000Z",
        lastEditedOn: "2026-01-02T00:00:00.000Z",
      });
    });

    it("reflects changes made through setters", () => {
      const article = makeArticle(validProps());
      article.setTitle("Updated title");
      article.setContent("Updated content");
      article.setImageUrl("https://example.com/updated.png");

      expect(article.toObject()).to.include({
        title: "Updated title",
        content: "Updated content",
        imageUrl: "https://example.com/updated.png",
      });
    });

    it("returns a new object on each call", () => {
      const article = makeArticle(validProps());
      expect(article.toObject()).not.to.equal(article.toObject());
    });

    it("does not expose internal state when the returned object is mutated", () => {
      const article = makeArticle(validProps());
      const obj = article.toObject();
      obj.title = "Hacked";
      obj.id = "hacked-id";
      expect(article.getTitle()).to.equal("My title");
      expect(article.getId()).to.equal(VALID_ID);
    });

    it("includes the generated id when none was provided", () => {
      const { id, ...rest } = validProps();
      expect(makeArticle(rest).toObject().id).to.equal("generated-id-456");
    });
  });

  describe("immutability", () => {
    it("returns a frozen object", () => {
      expect(Object.isFrozen(makeArticle(validProps()))).to.equal(true);
    });

    it("prevents replacing methods", () => {
      "use strict";
      const article = makeArticle(validProps());
      const original = article.getTitle;
      try {
        article.getTitle = () => "hacked";
      } catch (_) {
        // throws in strict mode; ignored in sloppy mode
      }
      expect(article.getTitle).to.equal(original);
      expect(article.getTitle()).to.equal("My title");
    });

    it("prevents adding new properties", () => {
      const article = makeArticle(validProps());
      try {
        article.extra = "value";
      } catch (_) {
        // throws in strict mode; ignored in sloppy mode
      }
      expect(article.extra).to.be.undefined;
    });

    it("prevents deleting methods", () => {
      const article = makeArticle(validProps());
      try {
        delete article.getId;
      } catch (_) {
        // throws in strict mode; ignored in sloppy mode
      }
      expect(typeof article.getId).to.equal("function");
    });

    it("exposes exactly the expected public API", () => {
      expect(Object.keys(makeArticle(validProps())).sort()).to.deep.equal(
        [
          "getAuthorsId",
          "getContent",
          "getCreatedOn",
          "getId",
          "getImageUrl",
          "getLastEditedOn",
          "getTitle",
          "setContent",
          "setImageUrl",
          "setLastEditedOn",
          "setTitle",
          "toObject",
        ].sort()
      );
    });
  });

  describe("instance isolation", () => {
    it("keeps state separate between two articles", () => {
      const a = makeArticle(validProps({ id: "id-a", title: "A" }));
      const b = makeArticle(validProps({ id: "id-b", title: "B" }));

      a.setTitle("A changed");

      expect(a.getTitle()).to.equal("A changed");
      expect(b.getTitle()).to.equal("B");
      expect(a.getId()).to.equal("id-a");
      expect(b.getId()).to.equal("id-b");
    });

    it("keeps factories with different modules independent", () => {
      const otherModules = {
        createId: () => "other-id",
        isValidId: () => true,
      };
      const otherMake = buildMakeArticle({ modules: otherModules });
      const { id, ...rest } = validProps();

      expect(otherMake(rest).getId()).to.equal("other-id");
      expect(makeArticle(rest).getId()).to.equal("generated-id-456");
    });
  });
});