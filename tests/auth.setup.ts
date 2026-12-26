import { test as setup, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('authenticate', async ({ page, request }) => {

    if (fs.existsSync(authFile)) {
        const loginResponse = await request.post('https://conduit-api.bondaracademy.com/api/users/login',
            {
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
        const storageStatefile = JSON.parse(fs.readFileSync(authFile, 'utf-8'))
        storageStatefile.origins[0].localStorage[0].value = token
        fs.writeFileSync(authFile, JSON.stringify(storageStatefile, null, 2))
    }

    else {
        // Perform authentication steps. Replace these actions with your own.
        await page.goto('https://conduit.bondaracademy.com/')
        await page.getByText('Sign in').click()
        await page.getByPlaceholder('Email').fill('hamza1@test.com')
        await page.getByPlaceholder('Password').fill('12345678')
        await page.getByRole('button', { name: 'Sign in' }).click()
        await expect(page.getByRole('link', { name: 'New Article' })).toBeVisible();

        // End of authentication steps.
        await page.context().storageState({ path: authFile });
    }
});