import { test, expect } from '@playwright/test';
import tags from '../test-data/tags.json'



test('Intercept the API requests before reaching server and mock the responses with the imported tags data', async ({ page }) => {
  // Intercept the API requests before reaching server and mock the responses with the imported tags data
  await page.route('*/**/api/tags', async (route) => {
    route.fulfill({
      json: tags // Use the imported tags data to fulfill the request
    })
  })
  await page.goto('https://conduit.bondaracademy.com/')
  await expect(page.locator('.navbar-brand')).toHaveText('conduit')
  await expect(page.locator('.sidebar .tag-pill')).toContainText(['Automation', 'Testing', 'Hamza'])


})

test('Intercept the API response on the way back from server for articles and modify the response to change the authors username', async ({ page }) => {
  // Intercept the API response on the way back from server for articles and modify the response to change the author's username
  await page.route('*/**/api/articles*', async (route) => {
    const response = await route.fetch()
    const body = await response.json()
    body.articles[0].author.username = 'Saifo'
    route.fulfill({
      json: body  // Modify the response body to change the author's username
    })
  })
  await page.goto('https://conduit.bondaracademy.com/')
  await expect(page.locator('.navbar-brand')).toHaveText('conduit')
  await expect(page.locator('.author')).toContainText(['Saifo'])
})

test('post article', async ({ page, request }) => {
  const loginResponse = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
    data: {
      "user": {
        "email": "hamza1@test.com",
        "password": "12345678"
      }
    }
  })
  expect((loginResponse).status()).toEqual(200)
  const loginResponseBody = await loginResponse.json()
  const token = loginResponseBody.user.token
  const newArticleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles', {
    headers: {
      'Authorization': `Token ${token}`
    },

    data: {
      article: {
        title: "Hamza 26 deeeec new article",
        description: "This is a test article",
        body: "This is the body of the test article",
        tagList: ["test11", "playwright11"]
      }
    }
  })
  expect((newArticleResponse).status()).toEqual(201)

})

test('create article', async ({ page, request }) => {


  await page.goto('https://conduit.bondaracademy.com/')
  await page.getByText('New Article').click()
  await page.getByPlaceholder('Article Title').fill('hamza 26 DecHOHOHO')
  await page.getByPlaceholder('What\'s this article about?').fill('This is a test article')
  await page.getByPlaceholder('Write your article (in markdown)').fill('This is the body of the test article')
  await page.getByPlaceholder('Enter tags').fill('test, playwright')
  await page.getByRole('button', { name: 'Publish Article' }).click()

  const newArticleResponse = await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles/')
  const newArticleResponseBody = await newArticleResponse.json()
  const articleSlugID = newArticleResponseBody.article.slug
  const loginResponse = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
    data: {
      "user": {
        "email": "hamza1@test.com",
        "password": "12345678"
      }
    }
  })

  expect((loginResponse).status()).toEqual(200)
  const loginResponseBody = await loginResponse.json()
  const token = loginResponseBody.user.token

  const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${articleSlugID}`, {
    headers: {
      Authorization: `Token ${token}`
    }
  })
  expect((deleteArticleResponse).status()).toEqual(204)

})