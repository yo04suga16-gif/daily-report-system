import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { trpc } from '../utils/trpc';

/**
 * 日報の型定義
 */
interface DailyReport {
  id: number;
  date: string;
  notes: string | null;
  totalHours: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * ホームページ(日報一覧)
 */
export function Home() {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 検索フィルター
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [keyword, setKeyword] = useState('');

  // 日報一覧を取得
  useEffect(() => {
    loadReports();
  }, [startDate, endDate]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await trpc.dailyReports.list.query({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setReports(data);
      setError(null);
    } catch (err) {
      setError('日報の取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 日付をフォーマット (YYYY-MM-DD → YYYY年MM月DD日)
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // キーワードでフィルタリング
  const filteredReports = reports.filter((report) => {
    if (!keyword) return true;
    const searchText = keyword.toLowerCase();
    return (
      report.date.includes(searchText) ||
      (report.notes && report.notes.toLowerCase().includes(searchText))
    );
  });

  // 月間集計を計算
  const calculateMonthlyTotal = () => {
    return filteredReports.reduce((total, report) => total + report.totalHours, 0);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">日報一覧</h2>
        <Link
          to="/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg"
        >
          ➕ 新規登録
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* 検索フィルター */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🔍 検索・フィルター</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 開始日 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              開始日
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 終了日 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              終了日
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* キーワード */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              キーワード
            </label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="日付や感想で検索"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* フィルターリセット */}
        {(startDate || endDate || keyword) && (
          <div className="mt-4">
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setKeyword('');
              }}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              🔄 フィルターをリセット
            </button>
          </div>
        )}
      </div>

      {/* 月間集計 */}
      {filteredReports.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                📊 集計
              </h3>
              <p className="text-sm text-gray-600">
                {filteredReports.length}件の日報
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">総労働時間</p>
              <p className="text-3xl font-bold text-blue-600">
                {calculateMonthlyTotal().toFixed(1)}時間
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 日報一覧 */}
      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 mb-4">
            {keyword || startDate || endDate
              ? '検索条件に一致する日報がありません'
              : 'まだ日報が登録されていません'}
          </p>
          <Link
            to="/new"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            最初の日報を登録する →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  日付
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  総労働時間
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  気づき・感想
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatDate(report.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-blue-600 font-semibold">
                      {report.totalHours.toFixed(1)}時間
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 line-clamp-2">
                      {report.notes || (
                        <span className="text-gray-400 italic">記入なし</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      to={`/edit/${report.id}`}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      編集
                    </Link>
                    <Link
                      to={`/view/${report.id}`}
                      className="text-green-600 hover:text-green-900"
                    >
                      詳細
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

