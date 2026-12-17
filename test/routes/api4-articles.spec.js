import { expect } from "chai";
import request from "supertest";
import { app } from "../../server/server.js";
import articleService from "../../server/api/articles/use-cases/index.js";
import {
  createAuthenticatedTestUser,
  deleteAuthenticatedTestUsers,
} from "../helpers/auth-fixtures.js";

describe("Article routes", () => {
  let admin;
  let moderator;
  let reader;
  let adminArticle;
  let moderatorArticle;
  const createdArticleIds = new Set();
  const testTitlePrefix = `article-${Date.now()}`;

  const createArticle = async (account, title) => {
    const response = await request(app)
      .post("/api/article")
      .set("token", account.token)
      .set("Cookie", `token=${account.token}`)
      .send({
        title,
        content: "Article test content",
        imageUrl: "https://example.test/image.png",
      });

    expect(response.status).to.equal(201);
    const articles = await articleService.getAllArticles();
    const article = articles.find(
      (item) => item.authorId === account.id && item.title === title
    );
    expect(article).to.be.an("object");
    createdArticleIds.add(article.id);
    return article;
  };

  const updateArticle = async (account, article) => {
    const response = await request(app)
      .patch("/api/article")
      .set("token", account.token)
      .set("Cookie", `token=${account.token}`)
      .send({
        id: article.id,
        title: `Updated ${article.title}`,
        content: "Updated article content",
        imageUrl: article.imageUrl,
      });

    expect(response.status).to.equal(200);
  };

  before(async () => {
    admin = await createAuthenticatedTestUser("admin");
    moderator = await createAuthenticatedTestUser("moderator");
    reader = await createAuthenticatedTestUser("reader");
  });

  after(async () => {
    for (const id of createdArticleIds) {
      if (await articleService.getArticleById(id)) {
        await articleService.deleteArticle(id);
      }
    }
    await deleteAuthenticatedTestUsers(admin, moderator, reader);
  });

  it("allows an administrator to create an article", async () => {
    adminArticle = await createArticle(admin, `${testTitlePrefix}-admin`);
  });

  it("allows an administrator to update an article", async () => {
    await updateArticle(admin, adminArticle);
  });

  it("allows an administrator to delete an article", async () => {
    const response = await request(app)
      .delete("/api/article")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`)
      .send({ id: adminArticle.id });

    expect(response.status).to.equal(200);
  });

  it("allows a moderator to create an article", async () => {
    moderatorArticle = await createArticle(
      moderator,
      `${testTitlePrefix}-moderator`
    );
  });

  it("allows a moderator to update an article", async () => {
    await updateArticle(moderator, moderatorArticle);
  });

  it("allows a moderator to delete an article", async () => {
    const response = await request(app)
      .delete("/api/article")
      .set("token", moderator.token)
      .set("Cookie", `token=${moderator.token}`)
      .send({ id: moderatorArticle.id });

    expect(response.status).to.equal(200);
  });

  it("does not allow a reader to create an article", async () => {
    const response = await request(app)
      .post("/api/article")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({
        title: `${testTitlePrefix}-reader`,
        content: "Article test content",
        imageUrl: "https://example.test/image.png",
      });

    expect(response.status).to.equal(403);
  });

  it("does not allow a reader to update an article", async () => {
    const response = await request(app)
      .patch("/api/article")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({
        id: adminArticle.id,
        title: "Not allowed",
        content: "Not allowed",
        imageUrl: "https://example.test/image.png",
      });

    expect(response.status).to.equal(403);
  });

  it("does not allow a reader to delete an article", async () => {
    const response = await request(app)
      .delete("/api/article")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({ id: moderatorArticle.id });

    expect(response.status).to.equal(403);
  });

  it("rejects article creation without a title", async () => {
    const response = await request(app)
      .post("/api/article")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`)
      .send({
        content: "Article test content",
        imageUrl: "https://example.test/image.png",
      });

    expect(response.status).to.equal(400);
  });

  it("rejects article creation without content", async () => {
    const response = await request(app)
      .post("/api/article")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`)
      .send({
        title: `${testTitlePrefix}-missing-content`,
        imageUrl: "https://example.test/image.png",
      });

    expect(response.status).to.equal(400);
  });

  it("rejects article creation without an image URL", async () => {
    const response = await request(app)
      .post("/api/article")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`)
      .send({
        title: `${testTitlePrefix}-missing-image`,
        content: "Article test content",
      });

    expect(response.status).to.equal(400);
  });

  it("requires authentication for article creation", async () => {
    const response = await request(app).post("/api/article").send({
      title: `${testTitlePrefix}-anonymous`,
      content: "Article test content",
      imageUrl: "https://example.test/image.png",
    });

    expect(response.status).to.equal(403);
  });

  it("requires authentication for article updates", async () => {
    const response = await request(app)
      .patch("/api/article")
      .send({ id: adminArticle.id, title: "Anonymous" });

    expect(response.status).to.equal(403);
  });

  it("requires authentication for article deletion", async () => {
    const response = await request(app)
      .delete("/api/article")
      .send({ id: adminArticle.id });

    expect(response.status).to.equal(403);
  });
});
