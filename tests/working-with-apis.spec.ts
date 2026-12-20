import { test, expect } from '@playwright/test';
import tags from '../test-data/tags.json'


test.beforeEach(async ({ page }) => {

  // Intercept the API requests before reaching server and mock the responses with the imported tags data
  await page.route('*/**/api/tags', async (route) => {
    route.fulfill({
      json: tags // Use the imported tags data to fulfill the request
    })

  })

  // Intercept the API response on the way back from server for articles and modify the response to change the author's username
  await page.route('*/**/api/articles*', async (route) => {
    const response = await route.fetch()
    const body = await response.json()
    body.articles[0].author.username = 'Hamza Askari'
    route.fulfill({
      json: body  // Modify the response body to change the author's username
    })
  })

  // Go to the starting url before each test.
  await page.goto('https://conduit.bondaracademy.com/')


})


test('has title', async ({ page }) => {

  await expect(page.locator('.navbar-brand')).toHaveText('conduit')
  await expect(page.locator('.sidebar .tag-pill')).toContainText(['Automation', 'Testing', 'Hamza'])
  await expect(page.locator('.author')).toContainText(['Hamza Askari'])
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
  expect((await loginResponse).status()).toEqual(200)
  const loginResponseBody = await loginResponse.json()
  const token = loginResponseBody.user.token
  const newArticleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles', {
    headers: {
      'Authorization': `Token ${token}`
    },
    
    data: {
      article: {
        title: "Hamza 19 Dec My New Articleee",
        description: "This is a test article",
        body: "This is the body of the test article",
        tagList: ["test11", "playwright11"]
      }
    }
  })
  expect((newArticleResponse).status()).toEqual(201)
})

