import { NextResponse } from 'next/server';
import { connectDBEnterprise } from '@/lib/db';
import FlaggedIssueModel from '@/models/flaggedIssue.model';
import MembersModel from '@/models/members.model';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, findingIds, assignedTo, priority, notes, companyId, userId } = body;

    if (!companyId || !userId) {
      return NextResponse.json(
        { error: 'Company ID and User ID are required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    switch (action) {
      case 'assign':
        if (!assignedTo || !findingIds?.length) {
          return NextResponse.json(
            { error: 'Assignment requires user and finding IDs' },
            { status: 400 }
          );
        }

        await FlaggedIssueModel.updateMany(
          { _id: { $in: findingIds }, companyId },
          {
            $set: {
              assignedTo,
              status: 'assigned',
              updatedAt: new Date(),
              'metadata.assignedBy': userId,
              'metadata.assignedAt': new Date()
            }
          }
        );

        break;

      case 'update_priority':
        if (!priority || !findingIds?.length) {
          return NextResponse.json(
            { error: 'Priority update requires priority level and finding IDs' },
            { status: 400 }
          );
        }

        await FlaggedIssueModel.updateMany(
          { _id: { $in: findingIds }, companyId },
          {
            $set: {
              severity: priority,
              updatedAt: new Date(),
              'metadata.priorityUpdatedBy': userId,
              'metadata.priorityUpdatedAt': new Date()
            }
          }
        );

        break;

      case 'resolve':
        if (!findingIds?.length) {
          return NextResponse.json(
            { error: 'Resolution requires finding IDs' },
            { status: 400 }
          );
        }

        await FlaggedIssueModel.updateMany(
          { _id: { $in: findingIds }, companyId },
          {
            $set: {
              status: 'resolved',
              resolvedAt: new Date(),
              resolvedBy: userId,
              'metadata.resolutionNotes': notes,
              updatedAt: new Date()
            }
          }
        );

        break;

      case 'bulk_update':
        const { updates } = body;
        if (!updates || !Array.isArray(updates)) {
          return NextResponse.json(
            { error: 'Bulk update requires updates array' },
            { status: 400 }
          );
        }

        for (const update of updates) {
          await FlaggedIssueModel.updateOne(
            { _id: update.id, companyId },
            {
              $set: {
                ...update.data,
                updatedAt: new Date(),
                'metadata.bulkUpdatedBy': userId
              }
            }
          );
        }

        break;

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: `${action} completed successfully`
    });

  } catch (error) {
    console.error('Workflow action error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    const type = searchParams.get('type'); // 'assignees' | 'activity' | 'stats'

    if (!companyId) {
      return NextResponse.json(
        { error: 'Company ID is required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    if (type === 'assignees') {
      // Get team members who can be assigned to findings
      const members = await MembersModel.find({
        companyId,
        status: 'active'
      }).select('name email role department');

      return NextResponse.json({
        success: true,
        data: {
          assignees: members.map((member: any) => ({
            id: member._id,
            name: member.name,
            email: member.email,
            role: member.role,
            department: member.department
          }))
        }
      });
    }

    if (type === 'activity') {
      // Get recent workflow activity
      const recentActivity = await FlaggedIssueModel.find({
        companyId,
        issueType: 'policy_violation',
        updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
      })
      .populate('assignedTo', 'name email')
      .populate('resolvedBy', 'name email')
      .sort({ updatedAt: -1 })
      .limit(50);

      return NextResponse.json({
        success: true,
        data: {
          activity: recentActivity.map((item: any) => ({
            id: item._id,
            title: item.title,
            action: item.status,
            timestamp: item.updatedAt,
            user: item.assignedTo || item.resolvedBy,
            severity: item.severity
          }))
        }
      });
    }

    if (type === 'stats') {
      // Get workflow statistics
      const stats = await Promise.all([
        FlaggedIssueModel.countDocuments({ companyId, issueType: 'policy_violation', status: 'open' }),
        FlaggedIssueModel.countDocuments({ companyId, issueType: 'policy_violation', status: 'assigned' }),
        FlaggedIssueModel.countDocuments({ companyId, issueType: 'policy_violation', status: 'in_progress' }),
        FlaggedIssueModel.countDocuments({ companyId, issueType: 'policy_violation', status: 'resolved' }),
        FlaggedIssueModel.countDocuments({ companyId, issueType: 'policy_violation', severity: 'critical' }),
        FlaggedIssueModel.countDocuments({ companyId, issueType: 'policy_violation', severity: 'high' })
      ]);

      return NextResponse.json({
        success: true,
        data: {
          stats: {
            open: stats[0],
            assigned: stats[1],
            inProgress: stats[2],
            resolved: stats[3],
            critical: stats[4],
            high: stats[5],
            total: stats[0] + stats[1] + stats[2] + stats[3]
          }
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: {}
    });

  } catch (error) {
    console.error('Workflow data error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
