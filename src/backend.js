// eslint-disable-next-line @typescript-eslint/no-require-imports
const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.httpHandler = {
  endpoints: [
      // POST /backend/project/flag  body: { shortName: string, flag: boolean }
      {
          method: 'POST',
          path: 'project/flag',
          permissions: ['READ_PROJECT', 'UPDATE_PROJECT'],
          handle: function handle(ctx) {

              try {
                  const body = ctx.request.json ? (ctx.request.json() || {}) : {};
                  const shortName = body.shortName;
                  const flag = body.flag;

                  if (typeof shortName !== 'string' || typeof flag !== 'boolean') {
                      ctx.response.code = 400;
                      ctx.response.json({ error: 'shortName and flag are required' });
                      return;
                  }

                  const project = entities.Project.findByKey(shortName);
                  if (!project) {
                      ctx.response.code = 404;
                      ctx.response.json({ error: 'project not found' });
                      return;
                  }

                  project.extensionProperties.booleanFlag = flag;
                  ctx.response.code = 200;

              }
              catch (err) {
                  ctx.response.code = 500;
                  ctx.response.json({ error: String(err) });

              }
          }
      },
      // POST /backend/projects/flags  body: { shortNames: string[] }
      {
          method: 'POST',
          path: 'projects/flags',
          permissions: ['READ_PROJECT'],
          handle: function handle(ctx) {
              try {
                  const body = ctx.request.json ? (ctx.request.json() || {}) : {};
                  const shortNames = Array.isArray(body.shortNames) ? body.shortNames : [];
                  if (shortNames.length === 0) {
                      ctx.response.code = 400;
                      return ctx.response.json({ error: "List of projects' shortNames required" });
                  }

                  const flags = {};
                  shortNames.forEach((shortName) => {
                      const project = typeof shortName === 'string' ? entities.Project.findByKey(shortName) : null;
                      flags[shortName] = project?.extensionProperties?.booleanFlag ?? false;
                  });

                  ctx.response.code = 200;
                  return ctx.response.json(flags);
              } catch (err) {
                  ctx.response.code = 500;
                  return ctx.response.json({ error: String(err) });
              }
          }
      }
  ]
};
