import React, {memo, useCallback, useEffect, useState} from 'react';
import Checkbox from "@jetbrains/ring-ui-built/components/checkbox/checkbox";

const host = await YTApp.register();

type Project = {
    key: string,
    name: string,
    booleanFlag: boolean
};

const AppComponent: React.FunctionComponent = () => {

    const [projects, setProjects] = useState<Project[]>([])


    const fetchProjects = async () => {

        try {
            const projsRaw : Array<{ key:string; name: string}> = await host.fetchYouTrack("admin/projects", {query: {fields:'key,name'}});

            const {flags }: {flags: Record<string, boolean>} = await host.fetchApp("backend/projects/flags",
                {
                    method: "POST",
                    body:{projectKeys: projsRaw.map(p => p.key)}
                });

            const projs: Project[] = projsRaw.map( p => (
                {...p,
                    booleanFlag: flags?.[p.key] ?? false
                }));

            setProjects(projs);
            // TODO: pop up
        }
        catch {
            // TODO: pop up
        }

    }

    useEffect(() => {
        fetchProjects();
    }, []);



  return (
    <div className="widget">
      <ul>
        {projects.map(project => {
                return (
                  <li key={project.key}>
                    {project.name}
                    <Checkbox>flag</Checkbox>
                  </li>
                );
            })
            }
      </ul>
    </div>
  );
};

export const App = memo(AppComponent);
