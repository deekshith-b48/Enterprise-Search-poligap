import { NextResponse } from 'next/server';
import { connectDBEnterprise } from '@/lib/db';
import EnterpriseIntegrationModel from '@/models/enterpriseIntegration.model';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');

    if (!companyId) {
      return NextResponse.json(
        { error: 'Company ID is required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    const integrations = await EnterpriseIntegrationModel.find({
      companyId,
      status: { $in: ['active', 'inactive', 'error'] }
    }).populate('platformDetails');

    const formattedIntegrations = integrations.map((integration: any) => ({
      id: integration._id,
      platformId: integration.platformId,
      name: integration.platformDetails?.name || integration.platformId,
      status: integration.status,
      lastSync: integration.lastSync,
      config: integration.config,
      createdAt: integration.createdAt,
      updatedAt: integration.updatedAt
    }));

    return NextResponse.json({
      success: true,
      data: {
        integrations: formattedIntegrations,
        total: formattedIntegrations.length
      }
    });

  } catch (error) {
    console.error('Integration retrieval error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { platformId, config, companyId, userId } = body;

    if (!platformId || !companyId || !userId) {
      return NextResponse.json(
        { error: 'Platform ID, Company ID, and User ID are required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    // Check if integration already exists
    const existingIntegration = await EnterpriseIntegrationModel.findOne({
      companyId,
      platformId
    });

    if (existingIntegration) {
      return NextResponse.json(
        { error: 'Platform is already connected' },
        { status: 409 }
      );
    }

    // Create new integration
    const newIntegration = await EnterpriseIntegrationModel.create({
      companyId,
      platformId,
      config: config || {},
      status: 'active',
      lastSync: new Date(),
      createdBy: userId
    });

    return NextResponse.json({
      success: true,
      data: {
        integration: {
          id: newIntegration._id,
          platformId: newIntegration.platformId,
          status: newIntegration.status,
          createdAt: newIntegration.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Integration creation error:', error);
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
        { error: 'Integration ID and Company ID are required' },
        { status: 400 }
      );
    }

    await connectDBEnterprise();

    const deletedIntegration = await EnterpriseIntegrationModel.findOneAndUpdate(
      { _id: id, companyId },
      {
        $set: {
          status: 'inactive',
          disconnectedAt: new Date()
        }
      },
      { new: true }
    );

    if (!deletedIntegration) {
      return NextResponse.json(
        { error: 'Integration not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Platform disconnected successfully'
    });

  } catch (error) {
    console.error('Integration deletion error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
