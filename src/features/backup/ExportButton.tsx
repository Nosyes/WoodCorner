import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Notice } from '../../components/ui/Notice';
import { today } from '../../lib/dates';
import { errorMessage } from '../../lib/errors';
import { strings } from '../../lib/strings';
import { useExportAll } from './api/useExportAll';

function download(fileName: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari cần địa chỉ này sống thêm một lúc sau khi bấm.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function ExportButton() {
  const exportAll = useExportAll();
  return (
    <Card className="mb-4 grid gap-3">
      <p>{strings.backup.hint}</p>
      {exportAll.error && <Notice>{errorMessage(exportAll.error)}</Notice>}
      <Button
        variant="secondary"
        disabled={exportAll.isPending}
        onClick={() =>
          exportAll.mutate(undefined, {
            onSuccess: (data) =>
              download(`wishdishes-${today()}.json`, JSON.stringify(data, null, 2)),
          })
        }
      >
        {strings.backup.export}
      </Button>
    </Card>
  );
}
