# SpendWise

## Project Description
SpendWise is a personal expense tracker. Users can record income and expenses, set a monthly budget, see their balance, and view spending by category. Data is saved in the browser with localStorage.

## Technologies Used
- HTML5
- CSS3
- JavaScript (vanilla)
- Git & GitHub
- Netlify

## GitHub Repository
https://github.com/feisalhanad14/spendwise-netlify

## Live Website
https://spendwise-netlify.netlify.app

## Deployment Process Summary
1. Built SpendWise with HTML, CSS and JavaScript in VS Code.
2. Initialized a Git repository and made the first commit.
3. Created a public GitHub repository (spendwise-netlify) and pushed the code.
4. Logged in to Netlify with GitHub and imported the repository.
5. Netlify detected a plain HTML site with no build step and deployed from the main branch.
6. Used the site name spendwise-netlify as a meaningful subdomain.
7. Updated the app (new tagline, monthly budget and date field), pushed to GitHub, and confirmed Netlify automatically redeployed the live site.
8. Tested all features on the live URL.

## Challenges Encountered During Deployment
- A repository named spendwise already existed on my GitHub, so I used the name spendwise-netlify instead.
- I first landed on Netlify's drag-and-drop page instead of the Import from Git option, and had to find the right screen.
- A mistyped Git email and commands pasted together on one line caused terminal errors, which I fixed by running them one at a time.
- The Netlify app was suspended in my GitHub settings, so Netlify could not see my repository until I unsuspended it.
- My site showed "Site not found" until I finished the Netlify import, and then it was private by default, so I changed Project visibility to Public.

## Lessons Learned
- Continuous deployment means every push to GitHub updates the live site automatically.
- The basic Git workflow is add, commit, push.
- Static sites need no build step, so Netlify can publish them directly.
- Testing the live site is as important as testing locally.
- New Netlify projects can be private by default, so I must check the visibility setting before sharing the link.
- Reading error messages carefully helps me find the real cause of a problem.