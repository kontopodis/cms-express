import { expect } from "chai";
import request from "supertest";
import {app} from "../../server.js";
import articleService from "../../api/articles/use-cases/index.js"

let readerToken;
let moderatorToken;
let adminToken;
const admin = {
  username: "admin",
  password: "1A_qwerty",
  email: "admin@gmail.com",
};
const moderator = {
  username: "Moderator",
  password: "1A_qwerty",
  email: "mod@gmail.com",
};

const reader = {
  username: "Reader",
  password: "1A_qwerty",
  email: "reader@gmail.com",
};

let articleToUpdate;
describe("Article tests", () => {
  before(async () => {
    // login admin
    const admin_response = await request(app).post("/admin/login").send({
      password: admin.password,
      email: admin.email,
    });
    adminToken = admin_response.body.token;

        // login moderator
    const mod_response = await request(app).post("/admin/login").send({
      password: moderator.password,
      email: moderator.email,
    });
    moderatorToken = mod_response.body.token;

        // login reader
    const reader_response = await request(app).post("/admin/login").send({
      password: reader.password,
      email: reader.email,
    });

    readerToken = reader_response.body.token;


  });

  after("clean up",async ()=>{
            const articles = await articleService.getAllArticles()
            articles.map((article)=>{
                articleService.deleteArticle(article.id)
            })
        })

  it("Should return 201 when creating an article by admin", async () => {
    const response = await request(app)
      .post("/admin/article")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        title: "A title",
        content: "Some Content",
        imageUrl: "some/url/somewhere",
      });
    expect(response.statusCode).to.be.equal(201);

    const allArticlesRes = await request(app).get("/articles");
    const allArticles = allArticlesRes.body;
    expect(allArticles.length).to.be.equal(1);
    articleToUpdate = allArticles[0];
  });
  it("should return 201 when updating an article by admin", async () => {
    articleToUpdate.title = "Updated Article";
    articleToUpdate.content = "Updated Content";
    articleToUpdate.createdOn = ""
    articleToUpdate.lastEditedOn = ""
    const response = await request(app)
      .patch("/admin/article")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send(articleToUpdate);

    expect(response.statusCode).to.be.equal(200);
  });

  it("should return 201 when deleting an article by admin", async () => {
    const response = await request(app)
      .delete("/admin/article")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        id: articleToUpdate.id,
      });

    expect(response.statusCode).to.be.equal(200);
  });

  it("Should return 201 when creating an article by moderator", async () => {
    const response = await request(app)
      .post("/admin/article")
      .set("token", moderatorToken)
      .set("Cookie","token="+moderatorToken)
      .send({
        title: "A title",
        content: "Some Content",
        imageUrl: "some/url/somewhere",
      });
    expect(response.statusCode).to.be.equal(201);

    const allArticlesRes = await request(app).get("/articles");
    const allArticles = allArticlesRes.body;
    expect(allArticles.length).to.be.equal(1);
    articleToUpdate = allArticles[0];
  });
  it("should return 201 when updating an article by moderator", async () => {
    articleToUpdate.title = "Updated Article";
    articleToUpdate.content = "Updated Content";
    articleToUpdate.createdOn = ""
    articleToUpdate.lastEditedOn = ""
    const response = await request(app)
      .patch("/admin/article")
      .set("token", moderatorToken)
      .set("Cookie","token="+moderatorToken)
      .send(articleToUpdate);

    expect(response.statusCode).to.be.equal(200);
  });

  it("should return 201 when deleting an article by moderator", async () => {
    const response = await request(app)
      .delete("/admin/article")
      .set("token", moderatorToken)
      .set("Cookie","token="+moderatorToken)
      .send({
        id: articleToUpdate.id,
      });

    expect(response.statusCode).to.be.equal(200);
  });

  it("Should return 403 when creating an article by reader", async () => {

    const response = await request(app)
      .post("/admin/article")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send({
        title: "A title",
        content: "Some Content",
        imageUrl: "some/url/somewhere",
      });
    expect(response.statusCode).to.be.equal(403);
  
  });
  it("should return 403 when updating an article by reader", async () => {
    articleToUpdate.title = "Updated Article";
    articleToUpdate.content = "Updated Content";
    articleToUpdate.createdOn = ""
    articleToUpdate.lastEditedOn = ""
    const response = await request(app)
      .patch("/admin/article")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send(articleToUpdate);

    expect(response.statusCode).to.be.equal(403);
  });

  it("should return 403 when deleting an article by reader", async () => {
    const response = await request(app)
      .delete("/admin/article")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send({
        id: articleToUpdate.id,
      });

    expect(response.statusCode).to.be.equal(403);
  });

  it("should return 400 when title is not defined", async () => {
    const response = await request(app)
      .post("/admin/article")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        content: "Some Content",
        imageUrl: "some/url/somewhere",
      });
    expect(response.statusCode).to.be.equal(400);
  });
  it("should return 400 when content is not defined", async () => {
    const response = await request(app)
      .post("/admin/article")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        title: "A title",
        imageUrl: "some/url/somewhere",
      });
    expect(response.statusCode).to.be.equal(400);
  });
  it("should return 400 when image is not defined", async () => {
    const response = await request(app)
      .post("/admin/article")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        title: "A title",
        content: "Some Content",
      });
    expect(response.statusCode).to.be.equal(400);
  });
  it(
    "should return 403 when trying to create an article without authentication",async ()=>{
      const response = await request(app)
      .post("/admin/article")
      .send({
        title: "A title",
        content: "Some Content",
        imageUrl:"some/url"
      });
    expect(response.statusCode).to.be.equal(403);
    }
  );
  it(
    "should return 403 when trying to update an article without authentication",async ()=>{
      const response = await request(app)
      .patch("/admin/article")
      .send({
        title: "A title",
        content: "Some Content",
        imageUrl:"some/url"
      });
    expect(response.statusCode).to.be.equal(403);
    }
  );
  it(
    "should return 403 when trying to delete an article without authentication",async ()=>{
      const response = await request(app)
      .delete("/admin/article")
      .send({
        title: "A title",
        content: "Some Content",
        imageUrl:"some/url"
      });
    expect(response.statusCode).to.be.equal(403);
    }
  );


});
