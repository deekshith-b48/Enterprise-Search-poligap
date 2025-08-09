import { NextResponse } from 'next/server';
import { connectDBEnterprise } from '@/lib/db';
import EnterpriseRuleModel from '@/models/enterpriseRule.model';
import FlaggedIssueModel from '@/models/flaggedIssue.model';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      name, 
      description, 
      platforms, 
      ruleType, 
      category, 
      severity, 
      condition, 
      action, 
      companyId, 
      userId 
    } = body;

    if (!name || !companyId || !userId) {
      return NextResponse.json(
        { error: 'Name, Company ID, and User ID are required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    const newRule = await EnterpriseRuleModel.create({
      name,
      description,
      platforms: platforms || ['all'],
      ruleType: ruleType || 'custom',
      category: category || 'Security',
      severity: severity || 'medium',
      condition: condition || {},
      action: action || 'flag',
      companyId,
      createdBy: userId,
      isActive: true,
      status: 'active'
    });

    return NextResponse.json({
      success: true,
      data: {
        rule: {
          id: newRule._id,
          name: newRule.name,
          description: newRule.description,
          platforms: newRule.platforms,
          ruleType: newRule.ruleType,
          category: newRule.category,
          severity: newRule.severity,
          status: newRule.status,
          createdAt: newRule.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Rule creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { 
      id,
      name, 
      description, 
      platforms, 
      ruleType, 
      category, 
      severity, 
      condition, 
      action, 
      companyId, 
      userId,
      isActive 
    } = body;

    if (!id || !companyId || !userId) {
      return NextResponse.json(
        { error: 'Rule ID, Company ID, and User ID are required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    const updatedRule = await EnterpriseRuleModel.findOneAndUpdate(
      { _id: id, companyId },
      {
        $set: {
          name,
          description,
          platforms,
          ruleType,
          category,
          severity,
          condition,
          action,
          isActive,
          updatedBy: userId,
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    if (!updatedRule) {
      return NextResponse.json(
        { error: 'Rule not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        rule: {
          id: updatedRule._id,
          name: updatedRule.name,
          description: updatedRule.description,
          platforms: updatedRule.platforms,
          ruleType: updatedRule.ruleType,
          category: updatedRule.category,
          severity: updatedRule.severity,
          status: updatedRule.status,
          isActive: updatedRule.isActive,
          updatedAt: updatedRule.updatedAt
        }
      }
    });

  } catch (error) {
    console.error('Rule update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const companyId = searchParams.get('companyId');

    if (!id || !companyId) {
      return NextResponse.json(
        { error: 'Rule ID and Company ID are required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    // Soft delete by setting isActive to false
    const deletedRule = await EnterpriseRuleModel.findOneAndUpdate(
      { _id: id, companyId },
      {
        $set: {
          isActive: false,
          deletedAt: new Date()
        }
      },
      { new: true }
    );

    if (!deletedRule) {
      return NextResponse.json(
        { error: 'Rule not found' },
        { status: 404 }
      );
    }

    // Also close any open findings related to this rule
    await FlaggedIssueModel.updateMany(
      { 
        companyId, 
        'metadata.ruleId': id,
        status: { $in: ['open', 'assigned', 'in_progress'] }
      },
      {
        $set: {
          status: 'closed',
          'metadata.closedReason': 'rule_deleted',
          closedAt: new Date()
        }
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Rule deleted successfully'
    });

  } catch (error) {
    console.error('Rule deletion error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
