import { siteConfig } from "@/config/site";

/**
 * The address developers call. Always with "www": the bare domain answers with a redirect, and
 * most HTTP clients drop the Authorization header when they follow one to another host.
 */
export const API_BASE = `${siteConfig.url.replace("://tryonclick.com", "://www.tryonclick.com")}/api/v1`;

/** The samples on /developers. They are real: copy, add a key, run. */

export const tryOnSamples = [
  {
    label: "curl",
    code: `# 1. Start a picture
curl ${API_BASE}/tryons \\
  -H "Authorization: Bearer $TRYONCLICK_KEY" \\
  -F person_image=@me.jpg \\
  -F garment_image=https://your-shop.com/shirt.jpg

# 2. Ask until "status" is "completed" (use the id from step 1)
curl ${API_BASE}/tryons/tryon_... \\
  -H "Authorization: Bearer $TRYONCLICK_KEY"

# 3. Save the picture
curl -L -o result.jpg ${API_BASE}/tryons/tryon_.../image \\
  -H "Authorization: Bearer $TRYONCLICK_KEY"`,
  },
  {
    label: "Node.js",
    code: `import { openAsBlob } from "node:fs";
import { writeFile } from "node:fs/promises";

const api = "${API_BASE}";
const headers = { Authorization: \`Bearer \${process.env.TRYONCLICK_KEY}\` };

const form = new FormData();
form.set("person_image", await openAsBlob("me.jpg"), "me.jpg");
form.set("garment_image", "https://your-shop.com/shirt.jpg");

let reply = await fetch(\`\${api}/tryons\`, { method: "POST", headers, body: form });
let job = await reply.json();
if (!reply.ok) throw new Error(job.error.message);

while (job.status === "processing") {
  await new Promise((done) => setTimeout(done, 2000));
  reply = await fetch(\`\${api}/tryons/\${job.id}\`, { headers });
  const next = await reply.json();
  if (!reply.ok) throw new Error(next.error.message);
  job = next;
}
if (job.status === "failed") throw new Error(job.error);

const picture = await fetch(job.image_url, { headers });
await writeFile("result.jpg", Buffer.from(await picture.arrayBuffer()));`,
  },
  {
    label: "Python",
    code: `import os, time, requests

api = "${API_BASE}"
headers = {"Authorization": f"Bearer {os.environ['TRYONCLICK_KEY']}"}

with open("me.jpg", "rb") as photo:
    reply = requests.post(
        f"{api}/tryons",
        headers=headers,
        files={"person_image": photo},
        data={"garment_image": "https://your-shop.com/shirt.jpg"},
    )
reply.raise_for_status()
job = reply.json()

while job["status"] == "processing":
    time.sleep(2)
    reply = requests.get(f"{api}/tryons/{job['id']}", headers=headers)
    reply.raise_for_status()
    job = reply.json()
if job["status"] == "failed":
    raise SystemExit(job["error"])

picture = requests.get(job["image_url"], headers=headers)
with open("result.jpg", "wb") as file:
    file.write(picture.content)`,
  },
];

export const tryOnReply = `{
  "id": "tryon_Zk3...",
  "status": "completed",
  "mode": "live",
  "created_at": "2026-12-15T10:12:04.000Z",
  "expires_at": "2026-12-21T10:12:04.000Z",
  "image_url": "${API_BASE}/tryons/tryon_Zk3.../image",
  "error": null
}`;

export const sizeRequest = `curl ${API_BASE}/size \\
  -H "Authorization: Bearer $TRYONCLICK_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "sex": "female",
    "height_cm": 165,
    "weight_kg": 65,
    "fit": "regular",
    "category": "tops",
    "size_chart": {
      "sizes": [
        { "size": "S", "chest": [84, 90] },
        { "size": "M", "chest": [90, 96] },
        { "size": "L", "chest": [96, 104] }
      ]
    }
  }'`;

/** Checked against the real reply in tests/developer-api.test.ts. */
export const sizeReply = `{
  "category": "tops",
  "size": "M",
  "between": null,
  "reason": "Medium should fit your chest comfortably.",
  "chart": "yours",
  "estimated_body_cm": {
    "chest": 92.2,
    "waist": 76.7,
    "hips": 101.3
  }
}`;

export const tryOnFields: { name: string; need: string; what: string }[] = [
  { name: "person_image", need: "Required", what: "One person, whole body if possible. A file, a data:image/… value, or a public https link. Up to 2 MB." },
  { name: "garment_image", need: "Required", what: "The product picture, given in any of the same three ways." },
  { name: "category", need: "Optional", what: "auto (default), tops, bottoms or one-pieces." },
  { name: "garment_photo_type", need: "Optional", what: "auto (default), model (worn by a person) or flat-lay (garment only)." },
  { name: "test_result", need: "Test keys", what: "completed (default) or failed, to try your error handling." },
];

export const apiErrors: { status: string; code: string; what: string }[] = [
  { status: "400", code: "invalid_request", what: "Something in the request is wrong. The message says what." },
  { status: "401", code: "invalid_key", what: "The key is missing, deleted or mistyped." },
  { status: "402", code: "no_credits", what: "The account has no credits left." },
  { status: "404", code: "not_found", what: "No such picture for this account and kind of key, or it has expired." },
  { status: "409", code: "not_ready", what: "You asked for the image before it was ready." },
  { status: "429", code: "too_many_requests", what: "Too fast. Wait the seconds in the Retry-After header." },
  { status: "429", code: "daily_cap", what: "Our total for today is used up. Try again tomorrow." },
  { status: "5xx", code: "server_error", what: "A problem on our side. Wait a little and try again." },
];
