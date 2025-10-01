import React, {ChangeEvent, memo, useEffect, useState} from 'react';
import Checkbox from "@jetbrains/ring-ui-built/components/checkbox/checkbox";

const host = await YTApp.register();

type Project = {
    shortName: string,
    name: string,
    booleanFlag: boolean
};

const AppComponent: React.FunctionComponent = () => {

    const [projects, setProjects] = useState<Project[]>([])


    const fetchProjects = async () => {
        try {
            const projsRaw: Array<{ shortName: string; name: string }> =
                await host.fetchYouTrack('admin/projects', { query: { fields: 'shortName,name' } });

            const shortNames = projsRaw.map(p => p.shortName);

            const flags : Record<string, boolean> =
                await host.fetchApp('backend/projects/flags', {
                    method: 'POST',
                    body: { shortNames }
                });

            const projs: Project[] = projsRaw.map(p => ({
                ...p,
                booleanFlag: flags?.[p.shortName] ?? false
            }));

            setProjects(projs);
        } catch {
            setProjects([]);
        }
    };
    useEffect(() => {
        fetchProjects();
    }, []);


    const handleCheckbox = async (shortName: string, checked: boolean) => {

        setProjects(prev => prev.map(p => (p.shortName === shortName ? { ...p, booleanFlag: checked } : p)));

        try {
            await host.fetchApp('backend/project/flag', {
                method: 'POST',
                body: { shortName, flag: checked }
            });

        } catch {
            setProjects(prev => prev.map(p => (p.shortName === shortName ? { ...p, booleanFlag: !checked } : p)));
        }
    };



  return (
    <div className="widget">
      <ul>
        {projects.map(project => {
                return (
                  <li key={project.shortName}>
                    {project.shortName}
                    <Checkbox
                      checked={project.booleanFlag}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          handleCheckbox(project.shortName,e.target.checked)}
                    >
                      persist
                    </Checkbox>
                  </li>
                );
            })
            }
      </ul>
    </div>
  );
};

export const App = memo(AppComponent);
