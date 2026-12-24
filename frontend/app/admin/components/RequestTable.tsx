import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Check, ClipboardList, Loader2, X } from "lucide-react";
import { requestType } from "../apis/requestApi";
import { useReviewRequest } from "../hooks/requestHooks";
import { useQueryClient } from "@tanstack/react-query";
import TableEmpty, { tableEmptyType } from "./emptyStates/TableEmpty";
import { TableSkeleton } from "./skeletonLoaders/TableSkeleton";
import { TableError } from "./TableError";
import { toast } from "react-toastify";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "./ui/StatusBadge";
import RejectDialog from "@/components/global/RejectDialog";

const RequestTable = ({
  requests,
  isLoading,
  isError = false,
  onRetry,
}: {
  requests?: requestType[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
}) => {
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<requestType | null>(null);
  const reviewRequest = useReviewRequest({
    onSuccess: () => {
      setActionLoading(null);
      toast.success("Request reviewed successfully");
      queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
    onError: (err) => {
      setActionLoading(null);
      toast.error(err.response?.data?.message ?? "Failed to review request");
    },
  });

  const handleReview = (
    requestId: string,
    status: "approved" | "rejected",
    note?: string,
  ) => {
    setActionLoading(`${requestId}-${status}`);
    reviewRequest.mutate({ requestId, status, note });
  };

  const tableEmptyProps: tableEmptyType = {
    colSpan: 8,
    header: "No requests found !",
    headerIcon: ClipboardList,
  };

  return (
    <>
    <Card>
      <CardContent className="pt-6">
        {isError ? (
          <TableError onRetry={onRetry ?? (() => {})} />
        ) : (
          <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Requester</TableHead>
            <TableHead className="hidden lg:table-cell">Department</TableHead>
            <TableHead className="hidden lg:table-cell">Resource</TableHead>
            <TableHead className="hidden lg:table-cell">Type</TableHead>
            <TableHead className="hidden lg:table-cell">Quantity</TableHead>
            <TableHead className="hidden sm:table-cell">Status</TableHead>
            <TableHead className="hidden lg:table-cell">Requested On</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        {isLoading ? (
          <TableSkeleton columnCount={8} />
        ) : (
          <TableBody>
            {requests?.length ? (
              requests.map((request) => (
                <TableRow key={request.requestId}>
                  <TableCell className="font-medium">
                    {request.requestedBy}
                    <span className="block text-xs font-normal text-foreground lg:hidden">
                      {request.resourceName} × {request.requestedQuantity}
                    </span>
                    <span className="block text-xs font-normal text-muted-foreground lg:hidden">
                      {request.requestedByDepartment ?? "N/A"} ·{" "}
                      {new Date(request.createdAt).toLocaleDateString()}
                    </span>
                    <span className="mt-1 block sm:hidden">
                      <StatusBadge status={request.status} />
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {request.requestedByDepartment ?? "N/A"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{request.resourceName}</TableCell>
                  <TableCell className="hidden capitalize lg:table-cell">
                    {request.resourceType}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{request.requestedQuantity}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <StatusBadge status={request.status} />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {request.status === "pending" ||
                    request.status === "forwarded" ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          aria-label="Approve"
                          disabled={actionLoading !== null}
                          onClick={() =>
                            handleReview(request.requestId, "approved")
                          }
                        >
                          {actionLoading ===
                          `${request.requestId}-approved` ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          <span className="hidden sm:inline">Approve</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          aria-label="Reject"
                          disabled={actionLoading !== null}
                          onClick={() => setRejecting(request)}
                        >
                          <X className="h-4 w-4" />
                          <span className="hidden sm:inline">Reject</span>
                        </Button>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {request.reviewedBy ? `by ${request.reviewedBy}` : "—"}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableEmpty {...tableEmptyProps} />
            )}
          </TableBody>
        )}
          </Table>
        )}
      </CardContent>
    </Card>

    {rejecting && (
      <RejectDialog
        open={!!rejecting}
        onOpenChange={(open) => {
          if (!open) setRejecting(null);
        }}
        employeeName={rejecting.requestedBy}
        resourceName={rejecting.resourceName}
        onConfirm={(reason) => {
          handleReview(
            rejecting.requestId,
            "rejected",
            reason || undefined,
          );
          setRejecting(null);
        }}
      />
    )}
    </>
  );
};

export default RequestTable;