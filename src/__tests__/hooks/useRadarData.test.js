import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRadarData } from '../../hooks/useRadarData'; const mockFetchRadarData = vi.fn(); vi.mock('../../utils/api', () =>({ fetchRadarData: (...args) =>mockFetchRadarData(...args),
})); const mockData = { host: 'test', radar: [], satellite: [], generated: 123 }; describe('useRadarData', () =>{ afterEach(() =>{ vi.restoreAllMocks(); }); it('loads data on mount and sets loading to false', async () =>{ mockFetchRadarData.mockResolvedValue(mockData); const { result } = renderHook(() =>useRadarData()); await waitFor(() =>expect(result.current.loading).toBe(false)); expect(result.current.radarData).toEqual(mockData); expect(result.current.error).toBeNull(); }); it('sets error on failure', async () =>{ mockFetchRadarData.mockRejectedValue(new Error('API Error')); const { result } = renderHook(() =>useRadarData()); await waitFor(() =>expect(result.current.loading).toBe(false)); expect(result.current.radarData).toBeNull(); expect(result.current.error).toBe('API Error'); }); it('provides refresh that reloads data', async () =>{ mockFetchRadarData.mockResolvedValue(mockData); const { result } = renderHook(() =>useRadarData()); await waitFor(() =>expect(result.current.loading).toBe(false)); mockFetchRadarData.mockClear(); const newData = { ...mockData, generated: 999 }; mockFetchRadarData.mockResolvedValue(newData); await act(async () =>{ result.current.refresh(); }); await waitFor(() =>expect(result.current.radarData?.generated).toBe(999)); });
  it('skips fetching while disabled and fetches once enabled', async () => {
    mockFetchRadarData.mockClear();
    mockFetchRadarData.mockResolvedValue(mockData);
    const { result, rerender } = renderHook(({ enabled }) => useRadarData(600000, enabled), {
      initialProps: { enabled: false },
    });
    expect(mockFetchRadarData).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);

    rerender({ enabled: true });
    await waitFor(() => expect(mockFetchRadarData).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(result.current.radarData).toEqual(mockData));
  });
});
