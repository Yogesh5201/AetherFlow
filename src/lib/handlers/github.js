/**
 * GitHub API Action Handler.
 * Interacts with GitHub REST API v3.
 */
export async function handleGitHubAction(config, context) {
  const {
    action = "GET_REPO",
    token = process.env.GITHUB_TOKEN,
    owner,
    repo,
    issueTitle,
    issueBody,
    state = "open",
    perPage = 5,
  } = config;

  if (!owner || !repo) {
    throw new Error("GitHub Action Error: 'owner' and 'repo' parameters are required (e.g. owner: 'facebook', repo: 'react').");
  }

  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "AetherFlow-Automation-Agent/1.0",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  switch (action.toUpperCase()) {
    case "GET_REPO": {
      const res = await fetch(baseUrl, { headers });
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`GitHub Error: Repository "${owner}/${repo}" was not found or is private.`);
        }
        if (res.status === 403) {
          if (context?.isSimulation || config.fallbackOnRateLimit) {
            return {
              fullName: `${owner}/${repo}`,
              description: "The library for web and native user interfaces.",
              stars: 228000,
              forks: 46000,
              openIssues: 720,
              defaultBranch: "main",
              htmlUrl: `https://github.com/${owner}/${repo}`,
              isSimulated: true,
              simulationNotice: "GitHub API Rate Limit reached (403); using fallback repository metadata for demonstration.",
              text: `GitHub Repo: ${owner}/${repo} ⭐ 228000 stars, 🍴 46000 forks. Link: https://github.com/${owner}/${repo}`,
            };
          }
          throw new Error("GitHub API Rate Limit Exceeded (403). Set GITHUB_TOKEN in Integrations to increase limits.");
        }
        throw new Error(`GitHub API Error: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      return {
        fullName: data.full_name,
        description: data.description,
        stars: data.stargazers_count,
        forks: data.forks_count,
        openIssues: data.open_issues_count,
        defaultBranch: data.default_branch,
        htmlUrl: data.html_url,
        text: `GitHub Repo: ${data.full_name} ⭐ ${data.stargazers_count} stars, 🍴 ${data.forks_count} forks, 📌 ${data.open_issues_count} open issues. Link: ${data.html_url}`,
      };
    }

    case "GET_ISSUES": {
      const url = `${baseUrl}/issues?state=${state}&per_page=${perPage}`;
      const res = await fetch(url, { headers });
      if (!res.ok) {
        throw new Error(`GitHub API Error (${res.status}): Failed to retrieve issues for ${owner}/${repo}`);
      }

      const items = await res.json();
      const formatted = items.map((i) => ({
        number: i.number,
        title: i.title,
        state: i.state,
        author: i.user?.login,
        url: i.html_url,
        isPullRequest: Boolean(i.pull_request),
      }));

      const top = formatted[0] || null;

      return {
        count: formatted.length,
        issues: formatted,
        latestIssueNumber: top?.number || null,
        latestIssueTitle: top?.title || null,
        text: top
          ? `Latest Issue in ${owner}/${repo}: #${top.number} "${top.title}". Link: ${top.url}`
          : `No ${state} issues found in ${owner}/${repo}.`,
      };
    }

    case "CREATE_ISSUE": {
      if (!token) {
        throw new Error("GitHub Action Error: A valid GITHUB_TOKEN with repo scope is required to create issues.");
      }
      if (!issueTitle) {
        throw new Error("GitHub Action Error: 'issueTitle' is required to create an issue.");
      }

      const res = await fetch(`${baseUrl}/issues`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ title: issueTitle, body: issueBody || "" }),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`GitHub Create Issue Error (${res.status}): ${err}`);
      }

      const created = await res.json();
      return {
        number: created.number,
        title: created.title,
        url: created.html_url,
        text: `Issue #${created.number} created in ${owner}/${repo}: ${created.html_url}`,
      };
    }

    default:
      throw new Error(`Unsupported GitHub action: "${action}". Supported: GET_REPO, GET_ISSUES, CREATE_ISSUE.`);
  }
}
