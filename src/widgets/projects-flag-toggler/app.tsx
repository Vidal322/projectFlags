import React, {ChangeEvent, memo, useEffect, useMemo, useState} from 'react';
import Checkbox from '@jetbrains/ring-ui-built/components/checkbox/checkbox';
import SimpleTable from '@jetbrains/ring-ui-built/components/table/simple-table';
import Button from '@jetbrains/ring-ui-built/components/button/button';
import Input from '@jetbrains/ring-ui-built/components/input/input';
import LoaderInline from '@jetbrains/ring-ui-built/components/loader-inline/loader-inline';
import Alert from '@jetbrains/ring-ui-built/components/alert/alert';

const host = await YTApp.register();

type Project = {
    id: string;
    shortName: string;
    name: string;
    booleanFlag: boolean;
};

const AppComponent: React.FunctionComponent = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isAlertClosing, setIsAlertClosing] = useState(false);
    const [query, setQuery] = useState('');

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const projsRaw: Array<{ shortName: string; name: string }> =
                await host.fetchYouTrack('admin/projects', { query: { fields: 'shortName,name' } });
            const shortNames = projsRaw.map(p => p.shortName);

            const flags: Record<string, boolean> =
                await host.fetchApp('backend/projects/flags', {
                    method: 'POST',
                    body: { shortNames }
                });

            setProjects(
                projsRaw.map(p => ({
                    id: p.shortName,
                    shortName: p.shortName,
                    name: p.name,
                    booleanFlag: flags?.[p.shortName] ?? false
                }))
            );
        } catch {
            setProjects([]);
            setError('Could not load projects. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleCheckbox = async (shortName: string, checked: boolean) => {
        setProjects(prev =>
            prev.map(p => (p.shortName === shortName ? { ...p, booleanFlag: checked } : p))
        );
        try {
            await host.fetchApp('backend/project/flag', {
                method: 'POST',
                body: { shortName, flag: checked }
            });
        } catch {
            setProjects(prev =>
                prev.map(p => (p.shortName === shortName ? { ...p, booleanFlag: !checked } : p))
            );
            setError(`Failed to update "${shortName}".`);
        }
    };

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {return projects;}
        return projects.filter(
            p => p.shortName.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)
        );
    }, [projects, query]);

    const columns = [
        { id: 'shortName', title: 'Project' },
        { id: 'name', title: 'Name' },
        {
            id: 'booleanFlag',
            title: 'Persist',
            rightAlign: true,
            getValue: (p: Project) => (
              <Checkbox
                checked={p.booleanFlag}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        handleCheckbox(p.shortName, e.target.checked)
                    }
                disabled={loading}
              >
                persist
              </Checkbox>
            )
        }
    ];

    return (
      <div className="app">
        <div className="toolbar">
          <div className="searchWrap">
            <Input
              className="searchInput"
              placeholder="Search projects…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <Button primary onClick={fetchProjects} className="toolbarBtn">Refresh</Button>
          {loading && <LoaderInline className="loadingInline"/>}
        </div>

        {Boolean(error) && (
          <div className="alertWrap">
            <Alert
              type={Alert.Type.ERROR}
              isClosing={isAlertClosing}
              onCloseRequest={() => setIsAlertClosing(true)}
              onClose={() => {
                          setIsAlertClosing(false);
                          setError('');
                      }}
            >
              {error}
            </Alert>
          </div>
          )}

        <div className="tableWrap">
          {filtered.length === 0 ? (
            <div className="emptyState">
              <div className="emptyTitle">
                {projects.length === 0 ? 'No projects' : 'No matches'}
              </div>
              <div className="emptyHint">
                {projects.length === 0
                                ? 'Try refreshing or check your permissions.'
                                : 'Adjust your search and try again.'}
              </div>
              <div className="emptyActions">
                <Button onClick={fetchProjects}>Refresh</Button>
              </div>
            </div>
                ) : (
                  <SimpleTable
                    columns={columns}
                    data={filtered}
                    isItemSelectable={() => false}
                  />
                )}
        </div>
      </div>
    );
};


export const App = memo(AppComponent);
