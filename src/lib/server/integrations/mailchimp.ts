/**
 * Mailchimp Integration
 * 
 * Required Setup:
 * 1. Create Mailchimp account: https://mailchimp.com/
 * 2. Get API key from Account > Extras > API Keys
 * 3. Get Server prefix (e.g., 'us1', 'us2') from Account > Extras > API Keys
 * 4. Add environment variables:
 *    - MAILCHIMP_API_KEY
 *    - MAILCHIMP_SERVER_PREFIX
 * 
 * Required NPM packages:
 * npm install @mailchimp/mailchimp_marketing
 */

import mailchimp from '@mailchimp/mailchimp_marketing';

interface MailchimpConfig {
  apiKey: string;
  serverPrefix: string;
}

interface ContactData {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: {
    addr1?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  tags?: string[];
  customFields?: Record<string, string>;
}

interface CampaignData {
  type: 'regular' | 'plaintext' | 'absplit' | 'rss' | 'variate';
  subject: string;
  title: string;
  fromName: string;
  replyTo: string;
  content: {
    html?: string;
    text?: string;
  };
  recipients: {
    listId: string;
    segmentOpts?: {
      savedSegmentId?: number;
      match?: 'any' | 'all';
      conditions?: Array<{
        condition_type: string;
        op: string;
        field: string;
        value: string;
      }>;
    };
  };
}

export class MailchimpIntegration {
  private config: MailchimpConfig;

  constructor(config: MailchimpConfig) {
    this.config = config;
    
    // Initialize Mailchimp
    mailchimp.setConfig({
      apiKey: config.apiKey,
      server: config.serverPrefix,
    });
  }

  /**
   * Test the connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await mailchimp.ping.get();
      return response.health_status === 'Everything\'s Chimpy!';
    } catch (error) {
      console.error('Mailchimp connection test failed:', error);
      return false;
    }
  }

  /**
 * Get account information
 */
  async getAccountInfo(): Promise<any> {
    try {
      return await mailchimp.ping.get();
    } catch (error) {
      console.error('Error fetching account info:', error);
      throw error;
    }
  }

  /**
   * Get all lists (audiences)
   */
  async getLists(): Promise<any> {
    try {
      const response = await mailchimp.lists.getAllLists();
      return response.lists;
    } catch (error) {
      console.error('Error fetching Mailchimp lists:', error);
      throw error;
    }
  }

  /**
   * Create a new list (audience)
   */
  async createList(listData: {
    name: string;
    contact: {
      company: string;
      address1: string;
      city: string;
      state: string;
      zip: string;
      country: string;
    };
    permission_reminder: string;
    use_archive_bar: boolean;
    campaign_defaults: {
      from_name: string;
      from_email: string;
      subject: string;
      language: string;
    };
  }): Promise<any> {
    try {
      return await mailchimp.lists.createList({
        name: listData.name,
        contact: listData.contact,
        permission_reminder: listData.permission_reminder,
        use_archive_bar: listData.use_archive_bar,
        campaign_defaults: listData.campaign_defaults,
        email_type_option: false,
      });
    } catch (error) {
      console.error('Error creating Mailchimp list:', error);
      throw error;
    }
  }

  /**
   * Add a contact to a list
   */
  async addContact(listId: string, contactData: ContactData): Promise<any> {
    try {
      const memberData = {
        email_address: contactData.email,
        status: 'subscribed',
        merge_fields: {
          FNAME: contactData.firstName || '',
          LNAME: contactData.lastName || '',
          PHONE: contactData.phone || '',
          ADDRESS: contactData.address?.addr1 || '',
          CITY: contactData.address?.city || '',
          STATE: contactData.address?.state || '',
          ZIP: contactData.address?.zip || '',
          COUNTRY: contactData.address?.country || '',
          ...contactData.customFields,
        },
        tags: contactData.tags || [],
      };

      return await mailchimp.lists.addListMember(listId, memberData);
    } catch (error) {
      console.error('Error adding contact to Mailchimp:', error);
      throw error;
    }
  }

  /**
   * Update a contact
   */
  async updateContact(listId: string, email: string, contactData: Partial<ContactData>): Promise<any> {
    try {
      const subscriberHash = this.getSubscriberHash(email);
      
      const memberData = {
        merge_fields: {
          FNAME: contactData.firstName || '',
          LNAME: contactData.lastName || '',
          PHONE: contactData.phone || '',
          ADDRESS: contactData.address?.addr1 || '',
          CITY: contactData.address?.city || '',
          STATE: contactData.address?.state || '',
          ZIP: contactData.address?.zip || '',
          COUNTRY: contactData.address?.country || '',
          ...contactData.customFields,
        },
        tags: contactData.tags || [],
      };

      return await mailchimp.lists.setListMember(listId, subscriberHash, memberData);
    } catch (error) {
      console.error('Error updating Mailchimp contact:', error);
      throw error;
    }
  }

  /**
   * Remove a contact from a list
   */
  async removeContact(listId: string, email: string): Promise<any> {
    try {
      const subscriberHash = this.getSubscriberHash(email);
      return await mailchimp.lists.deleteListMember(listId, subscriberHash);
    } catch (error) {
      console.error('Error removing contact from Mailchimp:', error);
      throw error;
    }
  }

  /**
   * Get a contact from a list
   */
  async getContact(listId: string, email: string): Promise<any> {
    try {
      const subscriberHash = this.getSubscriberHash(email);
      return await mailchimp.lists.getListMember(listId, subscriberHash);
    } catch (error) {
      console.error('Error fetching Mailchimp contact:', error);
      throw error;
    }
  }

  /**
   * Get all contacts from a list
   */
  async getContacts(listId: string, count: number = 1000): Promise<any> {
    try {
      const response = await mailchimp.lists.getListMembersInfo(listId, {
        count: count,
        status: 'subscribed',
      });
      return response.members;
    } catch (error) {
      console.error('Error fetching Mailchimp contacts:', error);
      throw error;
    }
  }

  /**
   * Create a campaign
   */
  async createCampaign(campaignData: CampaignData): Promise<any> {
    try {
      const campaign = await mailchimp.campaigns.create({
        type: campaignData.type,
        recipients: campaignData.recipients,
        settings: {
          subject_line: campaignData.subject,
          title: campaignData.title,
          from_name: campaignData.fromName,
          reply_to: campaignData.replyTo,
          auto_footer: false,
        },
      });

      // Set campaign content
      if (campaignData.content.html || campaignData.content.text) {
        await mailchimp.campaigns.setContent(campaign.id, {
          html: campaignData.content.html,
          plain_text: campaignData.content.text,
        });
      }

      return campaign;
    } catch (error) {
      console.error('Error creating Mailchimp campaign:', error);
      throw error;
    }
  }

  /**
   * Send a campaign
   */
  async sendCampaign(campaignId: string): Promise<any> {
    try {
      return await mailchimp.campaigns.send(campaignId);
    } catch (error) {
      console.error('Error sending Mailchimp campaign:', error);
      throw error;
    }
  }

  /**
   * Get campaign statistics
   */
  async getCampaignStats(campaignId: string): Promise<any> {
    try {
      return await mailchimp.campaigns.get(campaignId);
    } catch (error) {
      console.error('Error fetching campaign stats:', error);
      throw error;
    }
  }

  /**
   * Get all campaigns
   */
  async getCampaigns(count: number = 100): Promise<any> {
    try {
      const response = await mailchimp.campaigns.list({
        count: count,
        status: 'sent',
      });
      return response.campaigns;
    } catch (error) {
      console.error('Error fetching Mailchimp campaigns:', error);
      throw error;
    }
  }

  /**
   * Create a segment
   */
  async createSegment(listId: string, segmentData: {
    name: string;
    options: {
      match: 'any' | 'all';
      conditions: Array<{
        condition_type: string;
        op: string;
        field: string;
        value: string;
      }>;
    };
  }): Promise<any> {
    try {
      return await mailchimp.lists.createSegment(listId, {
        name: segmentData.name,
        options: segmentData.options,
      });
    } catch (error) {
      console.error('Error creating Mailchimp segment:', error);
      throw error;
    }
  }

  /**
   * Get segments for a list
   */
  async getSegments(listId: string): Promise<any> {
    try {
      const response = await mailchimp.lists.listSegments(listId);
      return response.segments;
    } catch (error) {
      console.error('Error fetching Mailchimp segments:', error);
      throw error;
    }
  }

  /**
   * Add tags to a contact
   */
  async addTags(listId: string, email: string, tags: string[]): Promise<any> {
    try {
      const subscriberHash = this.getSubscriberHash(email);
      
      const tagData = tags.map(tag => ({
        name: tag,
        status: 'active',
      }));

      return await mailchimp.lists.updateListMemberTags(listId, subscriberHash, {
        tags: tagData,
      });
    } catch (error) {
      console.error('Error adding tags to contact:', error);
      throw error;
    }
  }

  /**
   * Remove tags from a contact
   */
  async removeTags(listId: string, email: string, tags: string[]): Promise<any> {
    try {
      const subscriberHash = this.getSubscriberHash(email);
      
      const tagData = tags.map(tag => ({
        name: tag,
        status: 'inactive',
      }));

      return await mailchimp.lists.updateListMemberTags(listId, subscriberHash, {
        tags: tagData,
      });
    } catch (error) {
      console.error('Error removing tags from contact:', error);
      throw error;
    }
  }

  /**
   * Get subscriber hash for an email (MD5 hash)
   */
  private getSubscriberHash(email: string): string {
    const crypto = require('crypto');
    return crypto.createHash('md5').update(email.toLowerCase()).digest('hex');
  }

  /**
   * Get list growth history
   */
  async getListGrowthHistory(listId: string): Promise<any> {
    try {
      const response = await mailchimp.lists.getListGrowthHistory(listId);
      return response.growth_history;
    } catch (error) {
      console.error('Error fetching list growth history:', error);
      throw error;
    }
  }

  /**
   * Get list activity
   */
  async getListActivity(listId: string): Promise<any> {
    try {
      const response = await mailchimp.lists.getListActivity(listId);
      return response.activity;
    } catch (error) {
      console.error('Error fetching list activity:', error);
      throw error;
    }
  }
}

/**
 * Helper function to create Mailchimp integration instance
 */
export function createMailchimpIntegration(): MailchimpIntegration {
  const config: MailchimpConfig = {
    apiKey: process.env.MAILCHIMP_API_KEY!,
    serverPrefix: process.env.MAILCHIMP_SERVER_PREFIX!,
  };

  if (!config.apiKey || !config.serverPrefix) {
    throw new Error('Mailchimp credentials not configured');
  }

  return new MailchimpIntegration(config);
} 