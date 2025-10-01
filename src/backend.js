// eslint-disable-next-line @typescript-eslint/no-require-imports
const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.httpHandler = {
  endpoints: [
      // POST /backend/project/flag { projectKey, flag }
      {
          method: 'POST',
          path: 'project/flag',
          permissions: ['READ_PROJECT'],
          handle: function handle(ctx) {

              try {
                  const requestKey = ctx.request.json().projectKey;
                  const requestFlag = ctx.request.json().flag;

                  if (!requestKey || !requestFlag) {
                      ctx.response.code = 400;
                      ctx.response.json({error: 'projectKey or flag required'});
                      return;
                  }

                  const project = entities.Project.findByKey(requestKey);

                  if (!project) {
                      ctx.response.code = 404;
                      ctx.response.json({error: "project not found"});
                      return;
                  }

                  project.extensionProperties.booleanFlag = requestFlag;

                  ctx.response.code = 200;
                  ctx.response.json({projectKey: requestKey, flag: requestFlag});
              }
              catch(err) {
                  ctx.response.code = 500;
                  ctx.response.json({error: String(err)});
              }
          }
      },
      // POST /backend/projects/flags {projectKeys}
      {
          method: 'POST',
          path: 'projects/flags',
          permissions: ['READ_PROJECT'],
          handle: function handle(ctx) {
              try {
                  const keys = ctx.request.json().projectKeys;
                  if (!keys) {
                      ctx.response.code = 400;
                      ctx.response.json({error: "List of projects' keys required"});
                      return;
                  }
                  let result = {};
                  keys.forEach((key) => {
                     let project = entities.Project.findByKey(key);
                     result[key] = project ? project.extensionProperties.booleanFlag : false;
                  });


                  ctx.response.code = 200;
                  ctx.response.json({ flags: result});

              }
              catch(err) {

                  ctx.response.code = 500;
                  ctx.response.json({error: String(err)});
              }

          }
      }
  ]
};
